import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({
  plugins: [react(), tailwindcss()],
  envPrefix: 'PUBLIC_',
  optimizeDeps: {
    include: [
      'react',
      'react-dom/client',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      '@phosphor-icons/react',
      'zod',
      '@tiptap/react',
      '@tiptap/starter-kit',
      '@tiptap/extension-image',
      '@tiptap/extension-youtube',
      '@tiptap/extension-table',
      '@tiptap/extension-task-list',
      '@tiptap/extension-task-item',
      '@tiptap/extension-text-align',
      '@tiptap/extension-highlight',
      '@tiptap/extension-subscript',
      '@tiptap/extension-superscript',
      '@tiptap/extension-placeholder',
    ],
  },
  appType: 'custom',
  build: { outDir: 'dist/client' },
  server: { host: '127.0.0.1', fs: { allow: ['..'] } },
  ssr: { noExternal: ['@longwing/shared'] },
});
