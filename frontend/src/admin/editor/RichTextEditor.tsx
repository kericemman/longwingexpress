import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { editorExtensions } from './editor-extensions';
import {
  plainDocument,
  plainText,
  safeLink,
  youtubeEmbed,
  type RichDocument,
} from '@longwing/shared';
import {
  ArrowCounterClockwiseIcon,
  ArrowClockwiseIcon,
  TextBolderIcon,
  TextItalicIcon,
  TextUnderlineIcon,
  TextStrikethroughIcon,
  ListBulletsIcon,
  ListNumbersIcon,
  LinkIcon,
  ImageIcon,
  YoutubeLogoIcon,
  TextAlignLeftIcon,
  TextAlignCenterIcon,
  TextAlignRightIcon,
  QuotesIcon,
  CodeIcon,
  HighlighterIcon,
  TableIcon,
  ListChecksIcon,
  EraserIcon,
} from '@phosphor-icons/react';
type Panel = 'link' | 'image' | 'youtube' | undefined;
export type RichTextEditorProps = {
  value?: RichDocument;
  fallback?: string;
  onChange: (doc: RichDocument, text: string) => void;
  disabled?: boolean;
  label?: string;
  csrf: string;
  mediaScope?: 'editorial' | 'private-report' | 'private-enquiry';
};
export function RichTextEditor({
  value,
  fallback = '',
  onChange,
  disabled = false,
  label = 'Rich text',
  csrf,
  mediaScope = 'editorial',
}: RichTextEditorProps) {
  const id = useId();
  const [panel, setPanel] = useState<Panel>();
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);
  const [mode, setMode] = useState<'url' | 'upload'>('upload');
  const editor = useEditor({
    extensions: editorExtensions(),
    content: value ?? plainDocument(fallback),
    immediatelyRender: false,
    editable: !disabled,
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': label,
        class: 'rich-content editor-content',
      },
    },
    onUpdate: ({ editor }) => {
      const doc = editor.getJSON() as RichDocument;
      onChange(doc, plainText(doc).trim());
    },
  });
  useEditorState({ editor, selector: ({ editor }) => (editor ? { state: editor.state } : null) });
  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [editor, disabled]);
  useEffect(() => {
    if (!editor) return;
    const next = value ?? plainDocument(fallback);
    if (JSON.stringify(editor.getJSON()) !== JSON.stringify(next))
      editor.commands.setContent(next, { emitUpdate: false });
  }, [editor, value, fallback]);
  function button(
    name: string,
    icon: ReactNode,
    action: () => void,
    active = false,
    blocked = false,
  ) {
    return (
      <button
        key={name}
        type="button"
        className={`editor-tool ${active ? 'is-active' : ''}`}
        title={name}
        aria-label={name}
        aria-pressed={active}
        disabled={disabled || !editor || blocked}
        onClick={action}
      >
        {icon}
      </button>
    );
  }
  function show(next: Panel) {
    setPanel(panel === next ? undefined : next);
    setError('');
  }
  async function insert(event: FormEvent<HTMLDivElement>) {
    // Panels live inside the outer CMS form: use a button, not a nested form.
    event.preventDefault();
  }
  async function addMedia() {
    if (!editor || working) return;
    const root = document.getElementById(`${id}-panel`);
    if (!root) return;
    const read = (name: string) =>
      (root.querySelector(`[name="${name}"]`) as HTMLInputElement)?.value ?? '';
    const confirmed = (root.querySelector('[name="permissionConfirmed"]') as HTMLInputElement)
      ?.checked;
    const evidence = {
      alt: read('alt'),
      source: read('source'),
      creator: read('creator'),
      licenceEvidence: read('licenceEvidence'),
      permissionConfirmed: !!confirmed,
    };
    if (
      !evidence.alt.trim() ||
      !evidence.source.trim() ||
      !evidence.creator.trim() ||
      evidence.licenceEvidence.trim().length < 10 ||
      !confirmed
    ) {
      setError('Add alt text, creator, source and licence evidence, then confirm permission.');
      return;
    }
    setWorking(true);
    setError('');
    try {
      let response: Response;
      if (mode === 'upload' || mediaScope !== 'editorial') {
        const file = (root.querySelector('[name="file"]') as HTMLInputElement)?.files?.[0];
        if (!file) throw new Error('Choose an image file.');
        if (file.size > 10 * 1024 * 1024) throw new Error('Choose an image under 10 MB.');
        const data = new FormData();
        data.set('file', file);
        data.set('scope', mediaScope);
        for (const [key, value] of Object.entries(evidence)) data.set(key, String(value));
        response = await fetch('/api/v1/admin/media/upload', {
          method: 'POST',
          headers: { 'X-CSRF-Token': csrf },
          body: data,
        });
      } else
        response = await fetch('/api/v1/admin/media/url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
          body: JSON.stringify({ ...evidence, scope: mediaScope, url: read('url') }),
        });
      const data = await response.json();
      if (!response.ok) {
        const details = (data.error?.fields ?? [])
          .map((field: { path: string; message: string }) => `${field.path}: ${field.message}`)
          .join(' · ');
        throw new Error(details || data.error?.message || 'Unable to add image.');
      }
      editor
        .chain()
        .focus()
        .setImage({ src: data.src, alt: data.alt, title: read('caption') || undefined })
        .run();
      setPanel(undefined);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to add image.');
    } finally {
      setWorking(false);
    }
  }
  const e = editor;
  return (
    <div className={`rich-editor ${disabled ? 'is-readonly' : ''}`}>
      <div className="editor-label" id={`${id}-label`}>
        {label}
        <span>{disabled ? 'Review mode' : 'Tiptap editor'}</span>
      </div>
      {!disabled && (
        <div role="toolbar" aria-label={`${label} formatting`} className="editor-toolbar">
          <select
            aria-label="Text style"
            className="editor-select"
            disabled={!e}
            value={
              e?.isActive('heading', { level: 2 })
                ? 'h2'
                : e?.isActive('heading', { level: 3 })
                  ? 'h3'
                  : 'paragraph'
            }
            onChange={(event) => {
              if (event.target.value === 'paragraph') e?.chain().focus().setParagraph().run();
              else
                e?.chain()
                  .focus()
                  .toggleHeading({ level: event.target.value === 'h2' ? 2 : 3 })
                  .run();
            }}
          >
            <option value="paragraph">Paragraph</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
          </select>
          {button(
            'Bold',
            <TextBolderIcon />,
            () => e?.chain().focus().toggleBold().run(),
            e?.isActive('bold'),
          )}
          {button(
            'Italic',
            <TextItalicIcon />,
            () => e?.chain().focus().toggleItalic().run(),
            e?.isActive('italic'),
          )}
          {button(
            'Underline',
            <TextUnderlineIcon />,
            () => e?.chain().focus().toggleUnderline().run(),
            e?.isActive('underline'),
          )}
          {button(
            'Strikethrough',
            <TextStrikethroughIcon />,
            () => e?.chain().focus().toggleStrike().run(),
            e?.isActive('strike'),
          )}
          {button(
            'Highlight',
            <HighlighterIcon />,
            () => e?.chain().focus().toggleHighlight().run(),
            e?.isActive('highlight'),
          )}
          {button(
            'Subscript',
            <span>x₂</span>,
            () => e?.chain().focus().toggleSubscript().run(),
            e?.isActive('subscript'),
          )}
          {button(
            'Superscript',
            <span>x²</span>,
            () => e?.chain().focus().toggleSuperscript().run(),
            e?.isActive('superscript'),
          )}
          <span className="editor-divider" />
          {button(
            'Bullet list',
            <ListBulletsIcon />,
            () => e?.chain().focus().toggleBulletList().run(),
            e?.isActive('bulletList'),
          )}
          {button(
            'Numbered list',
            <ListNumbersIcon />,
            () => e?.chain().focus().toggleOrderedList().run(),
            e?.isActive('orderedList'),
          )}
          {button(
            'Checklist',
            <ListChecksIcon />,
            () => e?.chain().focus().toggleTaskList().run(),
            e?.isActive('taskList'),
          )}
          {button(
            'Quote',
            <QuotesIcon />,
            () => e?.chain().focus().toggleBlockquote().run(),
            e?.isActive('blockquote'),
          )}
          {button(
            'Code block',
            <CodeIcon />,
            () => e?.chain().focus().toggleCodeBlock().run(),
            e?.isActive('codeBlock'),
          )}
          {button(
            'Align left',
            <TextAlignLeftIcon />,
            () => e?.chain().focus().setTextAlign('left').run(),
            e?.isActive({ textAlign: 'left' }),
          )}
          {button(
            'Align centre',
            <TextAlignCenterIcon />,
            () => e?.chain().focus().setTextAlign('center').run(),
            e?.isActive({ textAlign: 'center' }),
          )}
          {button(
            'Align right',
            <TextAlignRightIcon />,
            () => e?.chain().focus().setTextAlign('right').run(),
            e?.isActive({ textAlign: 'right' }),
          )}
          {button('Insert divider', <span>—</span>, () =>
            e?.chain().focus().setHorizontalRule().run(),
          )}
          <span className="editor-divider" />
          {button('Link', <LinkIcon />, () => show('link'), e?.isActive('link'))}
          {button('Image', <ImageIcon />, () => show('image'))}
          {button('YouTube video', <YoutubeLogoIcon />, () => show('youtube'))}
          {button('Insert table', <TableIcon />, () =>
            e?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
          )}
          {button('Clear formatting', <EraserIcon />, () =>
            e?.chain().focus().unsetAllMarks().clearNodes().run(),
          )}
          {button(
            'Undo',
            <ArrowCounterClockwiseIcon />,
            () => e?.chain().focus().undo().run(),
            false,
            !e?.can().undo(),
          )}
          {button(
            'Redo',
            <ArrowClockwiseIcon />,
            () => e?.chain().focus().redo().run(),
            false,
            !e?.can().redo(),
          )}
        </div>
      )}
      {e?.isActive('table') && !disabled && (
        <div className="editor-table-tools" aria-label="Table controls">
          {(
            [
              ['Add row', () => e.chain().focus().addRowAfter().run()],
              ['Add column', () => e.chain().focus().addColumnAfter().run()],
              ['Delete row', () => e.chain().focus().deleteRow().run()],
              ['Delete column', () => e.chain().focus().deleteColumn().run()],
              ['Merge cells', () => e.chain().focus().mergeCells().run()],
              ['Split cell', () => e.chain().focus().splitCell().run()],
              ['Delete table', () => e.chain().focus().deleteTable().run()],
            ] as const
          ).map(([name, fn]) => (
            <button key={name} type="button" className="editor-text-tool" onClick={fn}>
              {name}
            </button>
          ))}
        </div>
      )}
      {panel && !disabled && (
        <div
          id={`${id}-panel`}
          className="editor-panel"
          onKeyDown={(event) => {
            if (event.key === 'Enter' && event.target instanceof HTMLInputElement)
              event.preventDefault();
          }}
          onSubmit={insert}
        >
          {panel === 'link' && (
            <>
              <label className="field-label">
                Link URL
                <input
                  name="href"
                  className="form-control"
                  defaultValue={String(e?.getAttributes('link').href ?? '')}
                  placeholder="https://…"
                />
              </label>
              <div className="mt-3 flex gap-3">
                <button
                  type="button"
                  className="button-secondary"
                  onClick={() => {
                    const href = (
                      document
                        .getElementById(`${id}-panel`)
                        ?.querySelector('[name="href"]') as HTMLInputElement
                    ).value;
                    if (!safeLink(href)) {
                      setError('Use HTTPS, an internal path, email or phone link.');
                      return;
                    }
                    e?.chain().focus().extendMarkRange('link').setLink({ href }).run();
                    setPanel(undefined);
                  }}
                >
                  Apply link
                </button>
                <button
                  type="button"
                  className="button-secondary"
                  onClick={() => {
                    e?.chain().focus().extendMarkRange('link').unsetLink().run();
                    setPanel(undefined);
                  }}
                >
                  Remove link
                </button>
              </div>
            </>
          )}
          {panel === 'youtube' && (
            <>
              <label className="field-label">
                YouTube URL
                <input
                  className="form-control"
                  name="video"
                  placeholder="https://www.youtube.com/watch?v=…"
                />
              </label>
              <p className="mt-2 text-sm text-muted">
                Use your company’s video or one you have permission to embed. Viewers choose when to
                load it.
              </p>
              <button
                type="button"
                className="button-secondary mt-3"
                onClick={() => {
                  const raw = (
                    document
                      .getElementById(`${id}-panel`)
                      ?.querySelector('[name="video"]') as HTMLInputElement
                  ).value;
                  const src = youtubeEmbed(raw);
                  if (!src) {
                    setError('Enter a valid YouTube watch, short or share URL.');
                    return;
                  }
                  e?.commands.setYoutubeVideo({ src });
                  setPanel(undefined);
                }}
              >
                Insert video
              </button>
            </>
          )}
          {panel === 'image' && (
            <>
              <div className="mb-4 flex gap-3">
                <button
                  type="button"
                  className="editor-text-tool"
                  aria-pressed={mode === 'upload'}
                  onClick={() => setMode('upload')}
                >
                  Upload image
                </button>
                <button
                  type="button"
                  className="editor-text-tool"
                  aria-pressed={mode === 'url'}
                  disabled={mediaScope !== 'editorial'}
                  onClick={() => setMode('url')}
                >
                  Image URL
                </button>
              </div>
              {mode === 'upload' || mediaScope !== 'editorial' ? (
                <label className="field-label">
                  Image file
                  <input
                    className="form-control"
                    name="file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                  />
                  <span className="mt-2 block text-xs text-muted">
                    JPEG, PNG, WebP or AVIF · up to 10 MB · private Cloudinary storage
                  </span>
                </label>
              ) : (
                <label className="field-label">
                  Image URL
                  <input className="form-control" name="url" type="url" placeholder="https://…" />
                </label>
              )}
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {(
                  [
                    ['alt', 'Alt text'],
                    ['caption', 'Caption (optional)'],
                    ['creator', 'Creator / rights owner'],
                    ['source', 'Source / original reference'],
                    ['licenceEvidence', 'Licence or permission evidence'],
                  ] as const
                ).map(([name, title]) => (
                  <label key={name} className="field-label">
                    {title}
                    <input className="form-control" name={name} />
                  </label>
                ))}
              </div>
              <label className="mt-4 flex items-start gap-3 text-sm">
                <input type="checkbox" name="permissionConfirmed" className="mt-1 size-5" />I
                confirm Long Wing has permission to use this image and have recorded the evidence
                above.
              </label>
              <button
                type="button"
                className="button-secondary mt-4"
                disabled={working}
                onClick={() => void addMedia()}
              >
                {working ? 'Adding image…' : 'Insert image'}
              </button>
            </>
          )}
          {error && (
            <p role="alert" className="mt-3 text-sm text-red-800">
              {error}
            </p>
          )}
          <button
            className="editor-text-tool mt-3"
            type="button"
            onClick={() => setPanel(undefined)}
          >
            Close panel
          </button>
        </div>
      )}
      {editor ? <EditorContent editor={editor} /> : <div className="editor-content">null</div>}
      <div className="editor-footer">
        <span>
          {
            plainText(value ?? plainDocument(fallback))
              .trim()
              .split(/\s+/)
              .filter(Boolean).length
          }{' '}
          words
        </span>
        <span>Changes are saved with your draft</span>
      </div>
    </div>
  );
}
