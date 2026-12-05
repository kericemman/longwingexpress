import { lazy, Suspense } from 'react';
import type { RichTextEditorProps } from './RichTextEditor';

const Editor = lazy(async () => {
  const editor = await import('./RichTextEditor');
  return { default: editor.RichTextEditor };
});

export function DeferredRichTextEditor(props: RichTextEditorProps) {
  return (
    <Suspense
      fallback={
        <div className="rich-editor-loading" role="status" aria-live="polite">
          <span className="dashboard-spinner" aria-hidden="true" />
          Loading editor…
        </div>
      }
    >
      <Editor {...props} />
    </Suspense>
  );
}
