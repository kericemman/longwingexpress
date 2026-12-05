import { z } from 'zod';
export const searchModules = ['articles', 'case-studies', 'reports', 'team'] as const;
export const searchQuerySchema = z.object({
  q: z.string().trim().max(120).default(''),
  type: z.enum(['all', ...searchModules]).default('all'),
  page: z.coerce.number().int().min(1).max(10000).default(1),
});
export type SearchQuery = z.infer<typeof searchQuerySchema>;
export type SearchItem = {
  title: string;
  description: string;
  path: string;
  type: (typeof searchModules)[number];
};
export type SearchResults = SearchQuery & { items: SearchItem[]; total: number };
