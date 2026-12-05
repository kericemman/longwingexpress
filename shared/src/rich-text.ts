import { z } from 'zod';
export type RichNode = {
  type: string;
  text?: string;
  attrs?: { [key: string]: string | number | boolean | number[] | null };
  marks?: { type: string; attrs?: { [key: string]: string | null } }[];
  content?: RichNode[];
};
export type RichDocument = RichNode & { type: 'doc'; content: RichNode[] };
export function safeLink(value: string): boolean {
  if (/^\/(?!\/)/.test(value))
    return !value.includes('\\') && ![...value].some((char) => char.charCodeAt(0) <= 32);
  if (/^(mailto:[^\s<>]+|tel:\+?[0-9() -]+)$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}
export function youtubeEmbed(value: string): string | undefined {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return;
    const host = url.hostname;
    const id =
      host === 'youtu.be'
        ? url.pathname.slice(1)
        : [
              'youtube.com',
              'www.youtube.com',
              'youtube-nocookie.com',
              'www.youtube-nocookie.com',
            ].includes(host)
          ? url.pathname === '/watch'
            ? url.searchParams.get('v')
            : /^\/(embed|shorts)\/([\w-]+)$/.exec(url.pathname)?.[2]
          : undefined;
    if (id && /^[\w-]{11}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
  } catch {
    /* Invalid URL. */
  }
}
const allowed = new Set([
  'doc',
  'paragraph',
  'heading',
  'text',
  'hardBreak',
  'blockquote',
  'bulletList',
  'orderedList',
  'listItem',
  'taskList',
  'taskItem',
  'codeBlock',
  'horizontalRule',
  'table',
  'tableRow',
  'tableCell',
  'tableHeader',
  'image',
  'youtube',
]);
const markNames = new Set([
  'bold',
  'italic',
  'underline',
  'strike',
  'code',
  'highlight',
  'subscript',
  'superscript',
  'link',
]);
export function validateRichDocument(value: unknown): value is RichDocument {
  if (!value || typeof value !== 'object') return false;
  let count = 0;
  const walk = (raw: unknown, depth: number): boolean => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || depth > 16 || ++count > 1500)
      return false;
    const n = raw as RichNode;
    if (
      !allowed.has(n.type) ||
      Object.keys(n).some((k) => !['type', 'text', 'attrs', 'marks', 'content'].includes(k))
    )
      return false;
    if (depth > 0 && n.type === 'doc') return false;
    if (n.type === 'text' && (typeof n.text !== 'string' || n.text.length > 40000 || !n.text))
      return false;
    if (n.text !== undefined && n.type !== 'text') return false;
    if (n.attrs) {
      if (typeof n.attrs !== 'object' || Array.isArray(n.attrs)) return false;
      const attrsByType: { [key: string]: string[] } = {
        paragraph: ['textAlign'],
        heading: ['level', 'textAlign'],
        orderedList: ['start', 'type'],
        taskItem: ['checked'],
        codeBlock: ['language'],
        tableCell: ['colspan', 'rowspan', 'colwidth', 'align'],
        tableHeader: ['colspan', 'rowspan', 'colwidth', 'align'],
        image: ['src', 'alt', 'title', 'width', 'height'],
        youtube: ['src', 'start', 'width', 'height'],
      };
      if (Object.keys(n.attrs).some((k) => !attrsByType[n.type]?.includes(k))) return false;
      if (
        n.attrs.textAlign != null &&
        !['left', 'center', 'right', 'justify'].includes(String(n.attrs.textAlign))
      )
        return false;
      if (n.type === 'heading' && ![2, 3].includes(Number(n.attrs.level))) return false;
      if (
        n.type === 'image' &&
        (!/^\/api\/v1\/media\/[a-f0-9-]{36}$/.test(String(n.attrs.src)) ||
          typeof n.attrs.alt !== 'string' ||
          !n.attrs.alt.trim() ||
          n.attrs.alt.length > 300)
      )
        return false;
      if (n.type === 'youtube' && !youtubeEmbed(String(n.attrs.src))) return false;
      for (const [key, v] of Object.entries(n.attrs)) {
        if (v !== null && !['string', 'number', 'boolean'].includes(typeof v) && !Array.isArray(v))
          return false;
        if (typeof v === 'string' && v.length > 1000) return false;
        if (
          Array.isArray(v) &&
          (key !== 'colwidth' ||
            v.length > 20 ||
            v.some((x) => !Number.isInteger(x) || x < 0 || x > 2000))
        )
          return false;
        if (typeof v === 'number' && (!Number.isFinite(v) || v < 0 || v > 100000)) return false;
      }
      if (
        ['tableCell', 'tableHeader'].includes(n.type) &&
        ['colspan', 'rowspan'].some(
          (k) =>
            n.attrs![k] != null &&
            (!Number.isInteger(n.attrs![k]) || Number(n.attrs![k]) < 1 || Number(n.attrs![k]) > 20),
        )
      )
        return false;
    } else if (['image', 'youtube', 'heading'].includes(n.type)) return false;
    if (
      n.marks !== undefined &&
      (!Array.isArray(n.marks) ||
        n.marks.length > 10 ||
        n.marks.some(
          (mark) =>
            !markNames.has(mark.type) ||
            Object.keys(mark).some((k) => !['type', 'attrs'].includes(k)) ||
            (mark.attrs &&
              (Object.keys(mark.attrs).some(
                (k) =>
                  !(
                    mark.type === 'link'
                      ? ['href', 'target', 'rel', 'class', 'title']
                      : mark.type === 'highlight'
                        ? ['color']
                        : []
                  ).includes(k),
              ) ||
                (mark.type === 'link' && !safeLink(String(mark.attrs.href))) ||
                (mark.type === 'highlight' &&
                  mark.attrs.color != null &&
                  !/^#[a-f\d]{6}$/i.test(mark.attrs.color)))),
        ))
    )
      return false;
    if (n.type === 'doc' && (!Array.isArray(n.content) || !n.content.length)) return false;
    const blocks = [
      'paragraph',
      'heading',
      'blockquote',
      'bulletList',
      'orderedList',
      'taskList',
      'codeBlock',
      'horizontalRule',
      'table',
      'image',
      'youtube',
    ];
    const childrenByType: { [key: string]: string[] } = {
      doc: blocks,
      paragraph: ['text', 'hardBreak'],
      heading: ['text', 'hardBreak'],
      codeBlock: ['text'],
      table: ['tableRow'],
      tableRow: ['tableCell', 'tableHeader'],
      bulletList: ['listItem'],
      orderedList: ['listItem'],
      taskList: ['taskItem'],
      listItem: blocks,
      taskItem: blocks,
      blockquote: blocks,
      tableCell: blocks,
      tableHeader: blocks,
      text: [],
      image: [],
      youtube: [],
      hardBreak: [],
      horizontalRule: [],
    };
    if (n.content?.some((child) => !childrenByType[n.type]?.includes(child.type))) return false;
    if (
      n.marks?.some(
        (mark) =>
          (mark.type === 'link' && !mark.attrs?.href) ||
          (mark.attrs &&
            Object.values(mark.attrs).some(
              (v) => v !== null && (typeof v !== 'string' || v.length > 1000),
            )),
      )
    )
      return false;
    return (
      n.content === undefined ||
      (Array.isArray(n.content) && n.content.every((child) => walk(child, depth + 1)))
    );
  };
  try {
    return (
      JSON.stringify(value).length <= 100000 && (value as RichNode).type === 'doc' && walk(value, 0)
    );
  } catch {
    return false;
  }
}
export const richDocumentSchema = z.custom<RichDocument>(
  validateRichDocument,
  'Unsupported or unsafe editor content.',
);
export function plainText(node: RichNode): string {
  return node.type === 'hardBreak'
    ? '\n'
    : (node.text ??
        (node.content ?? [])
          .map(plainText)
          .join(['doc', 'listItem', 'tableRow'].includes(node.type) ? '\n' : ''));
}
export function plainDocument(text: string): RichDocument {
  return {
    type: 'doc',
    content: text
      .split(/\n\s*\n/)
      .map((p) => ({ type: 'paragraph', content: p ? [{ type: 'text', text: p }] : [] })),
  };
}
export function mediaIds(node: RichNode): string[] {
  return [
    ...new Set([
      ...(node.type === 'image' ? [String(node.attrs?.src).split('/').at(-1)!] : []),
      ...(node.content ?? []).flatMap(mediaIds),
    ]),
  ];
}
