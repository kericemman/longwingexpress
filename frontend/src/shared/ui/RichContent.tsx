import { Fragment, useState, type ReactNode } from 'react';
import {
  safeLink,
  youtubeEmbed,
  headingClassName,
  type RichNode,
  type RichDocument,
} from '@longwing/shared';
function YouTube({ src }: { src: string }) {
  const [loaded, setLoaded] = useState(false);
  const embed = youtubeEmbed(src);
  if (!embed) return null;
  return (
    <div className="video-block">
      {loaded ? (
        <iframe
          src={embed}
          title="Embedded YouTube video"
          loading="lazy"
          allow="fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="video-placeholder">
          <p>YouTube video</p>
          <button className="button-secondary" type="button" onClick={() => setLoaded(true)}>
            Load video
          </button>
          <p className="text-sm text-muted">Loading connects to YouTube.</p>
        </div>
      )}
    </div>
  );
}
export type RichHeading = { id: string; text: string; level: 2 | 3 };
const nodeText = (node: RichNode): string =>
  node.text ?? node.content?.map(nodeText).join('') ?? '';
export function richHeadings(document: RichDocument): RichHeading[] {
  const headings: RichHeading[] = [];
  const counts = new Map<string, number>();
  const walk = (node: RichNode) => {
    if (node.type === 'heading') {
      const text = nodeText(node).trim();
      if (text) {
        const base =
          text
            .toLowerCase()
            .normalize('NFKD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || 'section';
        const count = (counts.get(base) ?? 0) + 1;
        counts.set(base, count);
        headings.push({
          id: count === 1 ? base : `${base}-${count}`,
          text,
          level: Number(node.attrs?.level) === 3 ? 3 : 2,
        });
      }
    }
    node.content?.forEach(walk);
  };
  walk(document);
  return headings;
}
function content(
  node: RichNode,
  key: number,
  headingState?: { items: RichHeading[]; index: number },
): ReactNode {
  const children = node.text ?? node.content?.map((child, i) => content(child, i, headingState));
  const align = ['left', 'center', 'right', 'justify'].includes(String(node.attrs?.textAlign))
    ? `rich-align-${node.attrs?.textAlign}`
    : '';
  let rendered: ReactNode;
  switch (node.type) {
    case 'text':
      rendered = children;
      break;
    case 'paragraph':
      return (
        <p className={align} key={key}>
          {children ?? <br />}
        </p>
      );
    case 'heading': {
      const heading = headingState?.items[headingState.index++];
      return Number(node.attrs?.level) === 3 ? (
        <h3 id={heading?.id} className={`${headingClassName} ${align} scroll-mt-32`} key={key}>
          {children}
        </h3>
      ) : (
        <h2 id={heading?.id} className={`${headingClassName} ${align} scroll-mt-32`} key={key}>
          {children}
        </h2>
      );
    }
    case 'blockquote':
      return <blockquote key={key}>{children}</blockquote>;
    case 'bulletList':
      return <ul key={key}>{children}</ul>;
    case 'orderedList':
      return (
        <ol start={Number(node.attrs?.start) || 1} key={key}>
          {children}
        </ol>
      );
    case 'listItem':
      return <li key={key}>{children}</li>;
    case 'taskList':
      return (
        <ul className="rich-task-list" key={key}>
          {children}
        </ul>
      );
    case 'taskItem':
      return (
        <li key={key}>
          <span aria-label={node.attrs?.checked ? 'Completed' : 'Not completed'}>
            {node.attrs?.checked ? '☑' : '☐'}
          </span>
          <div>{children}</div>
        </li>
      );
    case 'codeBlock':
      return (
        <pre key={key}>
          <code>{children}</code>
        </pre>
      );
    case 'hardBreak':
      return <br key={key} />;
    case 'horizontalRule':
      return <hr key={key} />;
    case 'table':
      return (
        <div className="rich-table-scroll" key={key}>
          <table>
            <tbody>{children}</tbody>
          </table>
        </div>
      );
    case 'tableRow':
      return <tr key={key}>{children}</tr>;
    case 'tableCell':
      return (
        <td
          className={node.attrs?.align ? `rich-align-${node.attrs.align}` : undefined}
          colSpan={Number(node.attrs?.colspan) || 1}
          rowSpan={Number(node.attrs?.rowspan) || 1}
          key={key}
        >
          {children}
        </td>
      );
    case 'tableHeader':
      return (
        <th
          className={node.attrs?.align ? `rich-align-${node.attrs.align}` : undefined}
          colSpan={Number(node.attrs?.colspan) || 1}
          rowSpan={Number(node.attrs?.rowspan) || 1}
          key={key}
        >
          {children}
        </th>
      );
    case 'image':
      return /^\/api\/v1\/media\/[a-f0-9-]{36}$/.test(String(node.attrs?.src)) ? (
        <figure key={key}>
          <img
            src={String(node.attrs?.src)}
            alt={String(node.attrs?.alt ?? '')}
            width={Number(node.attrs?.width) || undefined}
            height={Number(node.attrs?.height) || undefined}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
          {node.attrs?.title && <figcaption>{String(node.attrs.title)}</figcaption>}
        </figure>
      ) : null;
    case 'youtube':
      return <YouTube src={String(node.attrs?.src)} key={key} />;
    case 'doc':
      return <Fragment key={key}>{children}</Fragment>;
    default:
      return null;
  }
  for (const mark of node.marks ?? []) {
    switch (mark.type) {
      case 'bold':
        rendered = <strong>{rendered}</strong>;
        break;
      case 'italic':
        rendered = <em>{rendered}</em>;
        break;
      case 'underline':
        rendered = <u>{rendered}</u>;
        break;
      case 'strike':
        rendered = <s>{rendered}</s>;
        break;
      case 'code':
        rendered = <code>{rendered}</code>;
        break;
      case 'highlight':
        rendered = <mark>{rendered}</mark>;
        break;
      case 'subscript':
        rendered = <sub>{rendered}</sub>;
        break;
      case 'superscript':
        rendered = <sup>{rendered}</sup>;
        break;
      case 'link':
        if (safeLink(String(mark.attrs?.href)))
          rendered = (
            <a href={String(mark.attrs?.href)} rel="noopener noreferrer" target="_blank">
              {rendered}
            </a>
          );
        break;
    }
  }
  return <Fragment key={key}>{rendered}</Fragment>;
}
export function RichContent({
  document,
  headingAnchors = false,
  className = '',
}: {
  document: RichDocument;
  headingAnchors?: boolean;
  className?: string;
}) {
  const headingState = headingAnchors ? { items: richHeadings(document), index: 0 } : undefined;
  return (
    <div className={`rich-content ${className}`.trim()}>{content(document, 0, headingState)}</div>
  );
}
