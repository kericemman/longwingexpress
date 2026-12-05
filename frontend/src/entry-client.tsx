import { hydrateRoot } from 'react-dom/client';
import { App } from './public/App';
import type { SitePage } from './public/content/pages';
const root = document.getElementById('root');
const data = document.getElementById('page-data')?.textContent;
if (root && data) {
  const page = JSON.parse(data) as SitePage;
  if (page.kind === 'admin') {
    const { Admin, adminModule } = await import('./admin/Admin');
    hydrateRoot(
      root,
      <Admin
        module={adminModule(page.path)}
        view={
          page.path === '/admin' || page.path === '/admin/dashboard'
            ? 'overview'
            : page.path === '/admin/profile'
              ? 'profile'
              : page.path === '/admin/enquiries'
                ? 'enquiries'
                : 'content'
        }
      />,
    );
  } else hydrateRoot(root, <App page={page} />);
}
