import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRightIcon,
  ArrowClockwiseIcon,
  EnvelopeIcon,
  ClockIcon,
  CheckCircleIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import { Heading } from '../../shared/ui/Heading';
export const moduleNames: Record<string, string> = {
  articles: 'Articles',
  statistics: 'Statistics',
  team: 'Team members',
  'case-studies': 'Case studies',
  reports: 'Company reports',
  partners: 'Partner logos',
  testimonials: 'Testimonials',
};
type Summary = {
  name: string;
  role: string;
  updatedAt: string;
  modules: { module: string; total: number; drafts: number; review: number; published: number }[];
  enquiries?: number;
  newEnquiries?: number;
  unassigned?: number;
  emailAttention?: number;
  reviewQueue?: { id: string; module: string; title: string; updatedAt: string }[];
  recentEnquiries?: {
    id: string;
    reference: string;
    service: string;
    status: string;
    createdAt: string;
    assignee: string;
  }[];
  oldestOpen?: { id: string; reference: string; createdAt: string };
  internalReports: number;
};
function date(value: string) {
  return new Intl.DateTimeFormat('en-KE', {
    dateStyle: 'medium',
    timeZone: 'Africa/Nairobi',
  }).format(new Date(value));
}
export function Dashboard() {
  const [data, setData] = useState<Summary>();
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [uploadingProfile, setUploadingProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profileMessage, setProfileMessage] = useState('');
  const profileInput = useRef<HTMLInputElement>(null);
  async function uploadCompanyProfile(file?: File) {
    if (!file) return;
    setUploadingProfile(true);
    setProfileMessage('');
    const data = new FormData();
    data.set('file', file);
    data.set('source', 'Company supplied profile document');
    data.set('creator', 'Long Wing Express');
    data.set('licenceEvidence', 'Company-owned corporate profile approved for public download.');
    try {
      const response = await fetch('/api/v1/admin/company-profile', {
        method: 'POST',
        body: data,
        credentials: 'same-origin',
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message || 'Upload failed.');
      setProfileMessage('Company profile uploaded and published.');
    } catch (error) {
      setProfileMessage(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setUploadingProfile(false);
      if (profileInput.current) profileInput.current.value = '';
    }
  }
  const load = useCallback(async () => {
    setError('');
    setRefreshing(true);
    try {
      const response = await fetch('/api/v1/admin/dashboard');
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message || 'Unable to load the overview.');
      setData(result);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to load the overview.');
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, []);
  useEffect(() => void load(), [load]);
  const drafts = data?.modules.reduce((count, module) => count + module.drafts, 0) ?? 0;
  const review = data?.modules.reduce((count, module) => count + module.review, 0) ?? 0;
  const published = data?.modules.reduce((count, module) => count + module.published, 0) ?? 0;
  const handles = data?.enquiries !== undefined;
  const cards = handles
    ? [
        {
          title: 'New enquiries',
          value: data?.newEnquiries ?? 0,
          href: '/admin/enquiries?status=new',
          caption: 'Waiting to be handled',
          Icon: EnvelopeIcon,
        },
        {
          title: 'Open requests',
          value: data?.enquiries ?? 0,
          href: '/admin/enquiries?focus=open',
          caption: 'Active follow-ups',
          Icon: ClockIcon,
        },
        {
          title: 'Awaiting approval',
          value: review,
          href: '#publishing-queue',
          caption: 'Independent review required',
          Icon: WarningCircleIcon,
        },
        {
          title: 'Published content',
          value: published,
          href: '#website-content',
          caption: 'Live approved content',
          Icon: CheckCircleIcon,
        },
      ]
    : [
        {
          title: 'Drafts',
          value: drafts,
          href: '#website-content',
          caption: 'Work in progress',
          Icon: ClockIcon,
        },
        {
          title: 'Awaiting approval',
          value: review,
          href: '#publishing-queue',
          caption: 'Independent review required',
          Icon: WarningCircleIcon,
        },
        {
          title: 'Published content',
          value: published,
          href: '#website-content',
          caption: 'Live approved content',
          Icon: CheckCircleIcon,
        },
        {
          title: 'Shared reports',
          value: data?.internalReports ?? 0,
          href: '/admin/reports',
          caption: 'Reports available to you',
          Icon: CheckCircleIcon,
        },
      ];
  const attention = [
    ...(handles && data?.oldestOpen
      ? [
          {
            title: 'Oldest open request',
            detail: `${data.oldestOpen.reference} · received ${date(data.oldestOpen.createdAt)}`,
            href: `/admin/enquiries?id=${data.oldestOpen.id}`,
          },
        ]
      : []),
    ...(handles && data?.unassigned
      ? [
          {
            title: 'Assign incoming requests',
            detail: `${data.unassigned} open requests have no handler.`,
            href: '/admin/enquiries?focus=unassigned',
          },
        ]
      : []),
    ...(review
      ? [
          {
            title: data?.role === 'admin' ? 'Review submitted content' : 'Check submitted content',
            detail: `${review} records await independent approval.`,
            href: '#publishing-queue',
          },
        ]
      : []),
    ...(handles && data?.emailAttention
      ? [
          {
            title: 'Check email notifications',
            detail: `${data.emailAttention} requests have notifications needing attention.`,
            href: '/admin/enquiries?focus=email',
          },
        ]
      : []),
  ];
  if (loading && !data)
    return (
      <div className="dashboard-content-loader" role="status" aria-live="polite">
        <span className="dashboard-spinner" aria-hidden="true" />
        <span>Loading your workspace overview…</span>
      </div>
    );
  if (!data)
    return (
      <section className="overview-unavailable" role="alert">
        <WarningCircleIcon size={24} aria-hidden="true" />
        <div>
          <Heading level={2}>Overview unavailable</Heading>
          <p className="mt-2 text-sm text-muted">{error || 'The workspace could not be loaded.'}</p>
        </div>
        <button
          className="button-secondary"
          type="button"
          onClick={() => void load()}
          disabled={refreshing}
        >
          <ArrowClockwiseIcon size={16} aria-hidden="true" />
          {refreshing ? 'Retrying…' : 'Try again'}
        </button>
      </section>
    );
  return (
    <div className="overview-page">
      <div className="overview-heading">
        <div>
          <p className="eyebrow">LONG WING WORKSPACE</p>
          <Heading level={1} className="mt-3">
            Operations overview
          </Heading>
          <p className="mt-3 text-sm text-muted">
            Your incoming requests, publishing work and live website content at a glance.
          </p>
        </div>
        <div className="overview-controls">
          <a className="button-secondary" href="/">
            View website <ArrowUpRightIcon size={16} />
          </a>
          <button
            className="button-secondary"
            type="button"
            onClick={() => void load()}
            disabled={refreshing}
          >
            <ArrowClockwiseIcon size={16} />
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
          {data?.updatedAt && (
            <p className="text-xs text-muted">
              Updated{' '}
              {new Intl.DateTimeFormat('en-KE', {
                hour: '2-digit',
                minute: '2-digit',
                timeZone: 'Africa/Nairobi',
              }).format(new Date(data.updatedAt))}{' '}
              · Nairobi
            </p>
          )}
        </div>
      </div>
      {error && (
        <p className="overview-error" role="alert">
          {error} Showing the last successful overview.
        </p>
      )}
      <div className="overview-metrics">
        {cards.map(({ title, value, href, caption, Icon }) => (
          <a className="overview-metric" href={href} key={title}>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium">{title}</span>
              <Icon size={20} className="text-brand" aria-hidden="true" />
            </div>
            <p className="overview-metric-value">{value}</p>
            <span className="overview-metric-foot">
              <span>{caption}</span>
              <ArrowUpRightIcon size={16} aria-hidden="true" />
            </span>
          </a>
        ))}
      </div>
      <section className="overview-attention">
        <div className="flex items-center gap-3">
          <WarningCircleIcon size={22} className="text-brand" aria-hidden="true" />
          <Heading>Needs attention</Heading>
        </div>
        {attention.length ? (
          <div className="overview-attention-items">
            {attention.map((item) => (
              <a key={item.title} href={item.href}>
                <div>
                  <p className="font-medium text-sm">{item.title}</p>
                  <p className="mt-2 text-xs text-muted">{item.detail}</p>
                </div>
                <ArrowUpRightIcon size={18} aria-hidden="true" />
              </a>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">No pending attention items in your workspace.</p>
        )}
      </section>
      <div className={`overview-working ${handles ? '' : 'overview-working-editorial'}`}>
        {handles && (
          <section className="overview-panel">
            <div className="overview-panel-heading">
              <Heading>Recent enquiries</Heading>
              <a className="nav-link" href="/admin/enquiries">
                View inbox →
              </a>
            </div>
            <div className="overview-table-scroll">
              <table className="overview-table">
                <thead>
                  <tr>
                    <th>Request</th>
                    <th>Status</th>
                    <th>Assigned to</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentEnquiries?.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <a
                          className="font-medium text-brand"
                          href={`/admin/enquiries?id=${item.id}`}
                        >
                          {item.reference}
                        </a>
                        <p className="mt-1 text-xs text-muted">
                          {item.service.replaceAll('-', ' ')} · {date(item.createdAt)}
                        </p>
                      </td>
                      <td>
                        <span
                          className={`overview-status ${item.status === 'new' ? 'overview-status-new' : ''}`}
                        >
                          {item.status.replaceAll('_', ' ')}
                        </span>
                      </td>
                      <td className="text-sm">{item.assignee}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!data.recentEnquiries?.length && (
              <p className="overview-empty">
                No enquiries received yet. Public form submissions will appear here.
              </p>
            )}
          </section>
        )}
        <section className="overview-panel" id="publishing-queue">
          <div className="overview-panel-heading">
            <Heading>Publishing queue</Heading>
            <span className="overview-count">{review}</span>
          </div>
          {data.reviewQueue?.length ? (
            <ul className="overview-review-list">
              {data.reviewQueue.map((item, index) => (
                <li key={`${item.module}-${index}`}>
                  <a href={`/admin/${item.module}?id=${item.id}`}>
                    <p className="font-medium text-sm">{item.title}</p>
                    <p className="mt-2 text-xs text-muted">
                      {moduleNames[item.module]} · submitted {date(item.updatedAt)}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="overview-empty">
              No content awaiting review. Authors submit; the assigned administrator publishes.
            </p>
          )}
        </section>
      </div>
      <section className="overview-panel mt-6" id="website-content">
        <div className="overview-panel-heading">
          <Heading>Website content</Heading>
          <span className="text-xs text-muted">Counts reflect your access</span>
        </div>
        <div className="overview-table-scroll">
          <table className="overview-table">
            <thead>
              <tr>
                <th>Collection</th>
                <th>Drafts</th>
                <th>In review</th>
                <th>Published</th>
              </tr>
            </thead>
            <tbody>
              {data.modules.map((module) => (
                <tr key={module.module}>
                  <td>
                    <a className="font-medium text-brand" href={`/admin/${module.module}`}>
                      {moduleNames[module.module]}
                    </a>
                  </td>
                  <td>{module.drafts}</td>
                  <td>{module.review}</td>
                  <td>{module.published}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {data.role === 'admin' && (
        <section className="overview-panel overview-profile-panel mt-6">
          <div className="overview-profile-copy">
            <Heading>Company profile</Heading>
            <p className="mt-2 text-sm text-muted">
              Upload the public PDF used by the Download Company Profile button on the About page.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input
              ref={profileInput}
              className="sr-only"
              type="file"
              accept="application/pdf,.pdf"
              onChange={(event) => void uploadCompanyProfile(event.target.files?.[0])}
            />
            <button
              className="button-secondary"
              type="button"
              onClick={() => profileInput.current?.click()}
              disabled={uploadingProfile}
            >
              {uploadingProfile ? 'Uploading profile…' : 'Upload company profile PDF'}
            </button>
            {profileMessage && (
              <span role="status" className="text-sm text-muted">
                {profileMessage}
              </span>
            )}
          </div>
        </section>
      )}
      <section className="overview-actions mt-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted">Quick actions</p>
        <div className="overview-quick-actions">
          {handles && (
            <a href="/admin/enquiries">
              Manage enquiries <ArrowUpRightIcon size={16} />
            </a>
          )}
          {data.role === 'admin' ? (
            <>
              <a href="/admin/articles?new=1">
                Create article <ArrowUpRightIcon size={16} />
              </a>
              <a href="/admin/statistics?new=1">
                Add statistic <ArrowUpRightIcon size={16} />
              </a>
              <a href="/admin/reports?new=1">
                Add report <ArrowUpRightIcon size={16} />
              </a>
              <a href="/admin/testimonials">
                Review testimonials <ArrowUpRightIcon size={16} />
              </a>
            </>
          ) : (
            <>
              <a href="/admin/articles?new=1">
                Create article <ArrowUpRightIcon size={16} />
              </a>
              <a href="/admin/statistics?new=1">
                Add statistic <ArrowUpRightIcon size={16} />
              </a>
              <a href="/admin/partners?new=1">
                Add partner <ArrowUpRightIcon size={16} />
              </a>
            </>
          )}
          {data.role === 'admin' && (
            <a href="/admin/profile">
              Manage editors <ArrowUpRightIcon size={16} />
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
