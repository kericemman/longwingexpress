import {
  searchModules,
  type SearchQuery,
  type SearchResults,
  type SearchItem,
} from '@longwing/shared';
import type { PlatformStore } from './store.js';
export function searchFilter(module: SearchItem['type'], query: string) {
  const literal = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const fields =
    module === 'team'
      ? ['name', 'jobTitle', 'seoDescription']
      : module === 'reports'
        ? ['title', 'description', 'reportType']
        : ['title', 'summary'];
  return {
    live: { $exists: true },
    ...(module === 'reports' ? { 'live.visibility': 'public' } : {}),
    $or: fields.map((field) => ({ [`live.${field}`]: { $regex: literal, $options: 'i' } })),
  };
}
export async function searchPublished(
  store: PlatformStore,
  input: SearchQuery,
): Promise<SearchResults> {
  if (input.q.length < 2) return { ...input, items: [], total: 0 };
  const modules = input.type === 'all' ? searchModules : [input.type];
  // Project only public display fields before combining collections. No draft/evidence/file IDs.
  const stages = (module: SearchItem['type']) => [
    { $match: searchFilter(module, input.q) },
    {
      $project: {
        _id: 0,
        title: module === 'team' ? '$live.name' : '$live.title',
        description:
          module === 'team'
            ? '$live.jobTitle'
            : module === 'reports'
              ? '$live.description'
              : '$live.summary',
        path: { $concat: [`/${module}/`, '$live.slug'] },
        type: { $literal: module },
      },
    },
  ];
  const [result] = await store.db
    .collection(modules[0]!)
    .aggregate<{ items: SearchItem[]; count: { total: number }[] }>(
      [
        ...stages(modules[0]!),
        ...modules
          .slice(1)
          .map((module) => ({ $unionWith: { coll: module, pipeline: stages(module) } })),
        { $sort: { title: 1, path: 1 } },
        {
          $facet: {
            items: [{ $skip: (input.page - 1) * 12 }, { $limit: 12 }],
            count: [{ $count: 'total' }],
          },
        },
      ],
      { maxTimeMS: 3000 },
    )
    .toArray();
  return { ...input, items: result?.items ?? [], total: result?.count[0]?.total ?? 0 };
}
