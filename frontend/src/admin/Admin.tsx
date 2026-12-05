import { ArticleLibrary, type ArticleListRow } from './components/ArticleLibrary';
import { StatisticDisplayFields } from './components/StatisticDisplayFields';
import { WorkspaceSearch } from './components/WorkspaceSearch';
import { StaffProfile } from './components/StaffProfile';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  type ArticleInput,
  type StatisticInput,
  type PartnerInput,
  type TestimonialInput,
  type RichDocument,
  type StaffRole,
  type ContentInput,
  type ContentModule,
  contentSchemas,
  slugFromTitle,
  plainText,
  plainDocument,
  calculateReadingMinutes,
  articleCategoryLabels,
} from '@longwing/shared';
import { Dashboard, moduleNames } from './components/Dashboard';
import { EnquiryWorkspace } from './components/EnquiryWorkspace';
import {
  SquaresFourIcon,
  ArticleIcon,
  ChartBarIcon,
  UsersIcon,
  BriefcaseIcon,
  FilesIcon,
  HandshakeIcon,
  QuotesIcon,
  EnvelopeIcon,
  MagnifyingGlassIcon,
  ArrowLeftIcon,
  ListIcon,
  XIcon,
  GlobeIcon,
  SignOutIcon,
  ArrowClockwiseIcon,
} from '@phosphor-icons/react';
import { Heading } from '../shared/ui/Heading';
import { MediaEvidence } from './editor/MediaEvidence';
import { DeferredRichTextEditor } from './editor/DeferredRichTextEditor';
import {
  ReportControls,
  ArticleCoverControl,
  PortraitControl,
  PartnerLogoControl,
  InternalReports,
} from './components/ContentControls';
type Module = ContentModule;
type Input = ContentInput;
type User = {
  id: string;
  name: string;
  role: StaffRole;
  permissions?: { enquiriesHandle: boolean };
};
type ContentRecord = {
  _id: string;
  version: number;
  state: string;
  draft: Input & { authorId: string; authorName: string; revision: number };
  live?: unknown;
  updatedAt?: string;
  purgeAt?: string;
  history: { action: string; comment?: string; actorId: string; at: string }[];
};
type Session = { user: User; csrf: string };
type List = {
  items: ContentRecord[];
  page: number;
  total: number;
  counts?: Record<string, number>;
};
type Field = {
  key: string;
  label: string;
  type?: string;
  min?: number;
  max?: number;
  options?: string[];
};
const articleFields: Field[] = [
  { key: 'title', label: 'Article title', min: 3, max: 120 },
  { key: 'slug', label: 'URL slug', max: 100 },
  { key: 'summary', label: 'Summary', type: 'textarea', min: 20, max: 300 },
  {
    key: 'category',
    label: 'Category',
    options: [
      'air-freight',
      'aviation',
      'cargo-logistics',
      'industry-insights',
      'company-news',
      'operations-compliance',
    ],
  },
  { key: 'bylineName', label: 'Author name', min: 2, max: 120 },
  { key: 'bylinePosition', label: 'Author position', min: 2, max: 120 },
  { key: 'seoTitle', label: 'SEO title', min: 3, max: 70 },
  { key: 'seoDescription', label: 'SEO description', type: 'textarea', min: 20, max: 160 },
];
const statisticFields: Field[] = [
  { key: 'label', label: 'Record name (generated from description)', min: 3, max: 120 },
  { key: 'slug', label: 'Statistic key', max: 100 },
  { key: 'value', label: 'Raw value', max: 22 },
  { key: 'unit', label: 'Unit', max: 30 },
  { key: 'periodStart', label: 'Period start', type: 'date' },
  { key: 'periodEnd', label: 'Period end', type: 'date' },
  { key: 'sourceLabel', label: 'Public source label', min: 3, max: 200 },
  {
    key: 'sourceReference',
    label: 'Private source reference / evidence',
    type: 'textarea',
    min: 5,
    max: 2000,
  },
  { key: 'calculationMethod', label: 'Calculation method', type: 'textarea', min: 5, max: 2000 },
  { key: 'decimalPlaces', label: 'Display decimal places', type: 'number', min: 0, max: 4 },
  { key: 'qualifier', label: 'Public qualification / context', type: 'textarea', min: 3, max: 400 },
  {
    key: 'placement',
    label: 'Display placement',
    options: ['statistics', 'home', 'about', 'freight'],
  },
  { key: 'displayOrder', label: 'Display order', type: 'number', min: 0, max: 10000 },
];
const seo: Field[] = articleFields.filter((f) => f.key.startsWith('seo'));
const period: Field[] = [
  { key: 'periodStart', label: 'Period start', type: 'date' },
  { key: 'periodEnd', label: 'Period end', type: 'date' },
];
const identity: Field[] = articleFields.filter((f) => ['title', 'slug'].includes(f.key));
const moduleFields: Record<Module, Field[]> = {
  articles: articleFields,
  statistics: statisticFields,
  team: [
    { key: 'name', label: 'Full name', min: 3, max: 120 },
    { key: 'slug', label: 'URL slug' },
    { key: 'jobTitle', label: 'Role', min: 2, max: 120 },
    { key: 'profileLink', label: 'Professional profile URL (optional)', type: 'url' },
    {
      key: 'displayOrder',
      label: 'Team display order — lower numbers appear first',
      type: 'number',
      min: 0,
      max: 10000,
    },
    { key: 'consentConfirmed', label: 'Profile and portrait consent confirmed', type: 'checkbox' },
    { key: 'consentEvidence', label: 'Private consent evidence', type: 'textarea' },
    ...seo,
  ],
  'case-studies': [
    ...identity,
    { key: 'summary', label: 'Public summary', type: 'textarea', min: 20, max: 300 },
    { key: 'clientDisclosure', label: 'Client disclosure', options: ['anonymous', 'named'] },
    { key: 'clientLabel', label: 'Public client description', min: 3, max: 120 },
    { key: 'internalClientName', label: 'Private client name (optional)' },
    {
      key: 'service',
      label: 'Service',
      options: [
        'air-freight',
        'air-charter',
        'gsa',
        'flight-support',
        'aircraft-leasing',
        'consultancy',
      ],
    },
    { key: 'region', label: 'Region', min: 2, max: 120 },
    ...period,
    {
      key: 'permissionConfirmed',
      label: 'Client publication permission confirmed',
      type: 'checkbox',
    },
    { key: 'permissionEvidence', label: 'Private permission evidence', type: 'textarea' },
    { key: 'resultEvidence', label: 'Private results evidence', type: 'textarea' },
    ...seo,
  ],
  reports: [
    ...identity,
    { key: 'description', label: 'Public description', type: 'textarea', min: 20, max: 300 },
    { key: 'bylineName', label: 'Author name', min: 2, max: 120 },
    { key: 'bylinePosition', label: 'Author position', min: 2, max: 120 },
    {
      key: 'reportType',
      label: 'Report type',
      options: ['company', 'operational', 'financial', 'other'],
    },
    ...period,
    { key: 'visibility', label: 'Access', options: ['private', 'public'] },
    { key: 'rightsConfirmed', label: 'Report distribution rights confirmed', type: 'checkbox' },
    {
      key: 'redactionConfirmed',
      label: 'Public version reviewed for confidential information',
      type: 'checkbox',
    },
    { key: 'approvalEvidence', label: 'Private approval evidence', type: 'textarea' },
    ...seo,
  ],
  partners: [
    { key: 'name', label: 'Organisation name', min: 2, max: 120 },
    { key: 'slug', label: 'Partner key' },
    {
      key: 'relationshipCategory',
      label: 'Relationship category',
      options: ['client', 'operational-collaborator', 'airline-appointment'],
    },
    { key: 'website', label: 'Organisation website (optional)', type: 'url' },
    { key: 'displayOrder', label: 'Display order', type: 'number', min: 0, max: 10000 },
  ],
  testimonials: [
    { key: 'name', label: 'Client name', min: 2, max: 120 },
    { key: 'slug', label: 'Testimonial key' },
    { key: 'email', label: 'Client email', type: 'email' },
    { key: 'title', label: 'Title or company', min: 2, max: 160 },
    { key: 'testimonial', label: 'Testimonial', type: 'textarea', min: 20, max: 1200 },
    {
      key: 'publicationApproved',
      label: 'Client publication approval recorded',
      type: 'checkbox',
    },
    {
      key: 'mailingListConsent',
      label: 'Client mailing-list consent recorded',
      type: 'checkbox',
    },
    { key: 'displayOrder', label: 'Display order', type: 'number', min: 0, max: 10000 },
  ],
};
const richFields: Record<Module, { key: string; label: string }[]> = {
  articles: [{ key: 'richBody', label: 'Article body' }],
  statistics: [{ key: 'notes', label: 'Internal working notes' }],
  team: [{ key: 'biography', label: 'About team member (optional)' }],
  'case-studies': [
    { key: 'challenge', label: 'Challenge' },
    { key: 'approach', label: 'Approach' },
    { key: 'outcome', label: 'Outcome' },
  ],
  reports: [{ key: 'summary', label: 'Report summary' }],
  partners: [],
  testimonials: [],
};
export function adminModule(path: string): Module {
  const key = path.split('/')[2];
  return key && key in contentSchemas ? (key as Module) : 'articles';
}
const moduleTitles: Record<Module, string> = {
  articles: 'Articles',
  statistics: 'Statistics',
  team: 'Team members',
  'case-studies': 'Case studies',
  reports: 'Company reports',
  partners: 'Partner logos',
  testimonials: 'Testimonials',
};
function blank(module: Module): Input {
  if (!['articles', 'statistics'].includes(module)) {
    const data: Record<string, unknown> = Object.fromEntries(
      moduleFields[module].map((f) => [
        f.key,
        f.options?.[0] ?? (f.type === 'checkbox' ? false : f.type === 'number' ? 0 : ''),
      ]),
    );
    for (const f of richFields[module])
      data[f.key] = { type: 'doc', content: [{ type: 'paragraph' }] };
    if (module === 'reports') {
      data.readerIds = [];
      data.visibility = 'private';
      data.bylineName = '';
      data.bylinePosition = '';
    }
    return data as Input;
  }
  return module === 'articles'
    ? {
        title: '',
        slug: '',
        summary: '',
        category: 'company-news',
        bylineName: '',
        bylinePosition: '',
        body: '',
        seoTitle: '',
        seoDescription: '',
      }
    : {
        label: '',
        slug: '',
        value: '',
        unit: '',
        periodStart: '',
        periodEnd: '',
        sourceLabel: '',
        sourceReference: '',
        calculationMethod: '',
        decimalPlaces: 2,
        qualifier: '',
        placement: 'home',
        displayOrder: 0,
      };
}
function pick(module: Module, draft: Input): Input {
  if (!['articles', 'statistics'].includes(module)) {
    const keys = [
      ...moduleFields[module].map((f) => f.key),
      ...richFields[module].map((f) => f.key),
      'portraitId',
      'fileId',
      'externalUrl',
      'readerIds',
      'logoId',
      'imageId',
    ];
    return Object.fromEntries(Object.entries(draft).filter(([k]) => keys.includes(k))) as Input;
  }
  if (module === 'articles') {
    const {
      title,
      slug,
      summary,
      category = 'company-news',
      bylineName = '',
      bylinePosition = '',
      coverImageId,
      body,
      richBody,
      seoTitle,
      seoDescription,
    } = draft as ArticleInput;
    return {
      title,
      slug,
      summary,
      category,
      bylineName,
      bylinePosition,
      ...(coverImageId ? { coverImageId } : {}),
      body,
      ...(richBody ? { richBody } : {}),
      seoTitle,
      seoDescription,
    };
  }
  const {
    label,
    slug,
    value,
    unit,
    periodStart,
    periodEnd,
    sourceLabel,
    sourceReference,
    calculationMethod,
    decimalPlaces,
    qualifier,
    placement,
    displayOrder,
    notes,
  } = draft as StatisticInput;
  return {
    label,
    slug,
    value,
    unit,
    periodStart,
    periodEnd,
    sourceLabel,
    sourceReference,
    calculationMethod,
    decimalPlaces,
    qualifier,
    placement,
    displayOrder,
    ...(notes ? { notes } : {}),
  };
}
const nameOf = (draft: Input) =>
  'title' in draft ? draft.title : 'label' in draft ? draft.label : draft.name;
function ReactIcon(Icon: typeof ArticleIcon | undefined) {
  return Icon ? <Icon size={20} aria-hidden="true" /> : null;
}
function DashboardLoader({ label = 'Loading workspace…' }: { label?: string }) {
  return (
    <div className="dashboard-content-loader" role="status" aria-live="polite">
      <span className="dashboard-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
export function Admin({
  module = 'articles',
  view = 'content',
}: {
  module?: Module;
  view?: 'content' | 'overview' | 'enquiries' | 'profile';
}) {
  const [user, setUser] = useState<User>();
  const [csrf, setCsrf] = useState('');
  const [workspaceSearchOpen, setWorkspaceSearchOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [recordsLoading, setRecordsLoading] = useState(true);
  const [rows, setRows] = useState<ContentRecord[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<ContentRecord>();
  const [editing, setEditing] = useState(false);
  const [input, setInput] = useState<Input>(() => blank(module));
  const [comment, setComment] = useState('');
  const [articleQuery, setArticleQuery] = useState('');
  const [articleState, setArticleState] = useState('all');
  const listRequest = useRef(0);
  const [articleCounts, setArticleCounts] = useState<Record<string, number>>({});
  const [testimonialInvite, setTestimonialInvite] = useState<{ url: string; expiresAt: string }>();
  async function api<T>(path: string, data?: unknown): Promise<T> {
    const response = await fetch(`/api/v1/${path}`, {
      credentials: 'same-origin',
      ...(data === undefined
        ? {}
        : {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
            body: JSON.stringify(data),
          }),
    });
    if (response.status === 204) return undefined as T;
    const body = await response.json();
    if (!response.ok) {
      setFieldErrors(
        Object.fromEntries(
          (body.error?.fields ?? []).map((field: { path: string; message: string }) => [
            field.path.replace(/^input\./, ''),
            field.message,
          ]),
        ),
      );
      if (response.status === 401 && path !== 'auth/login') setUser(undefined);
      throw new Error(body.error?.message ?? 'The request could not be completed.');
    }
    return body as T;
  }
  async function refresh(target = page) {
    const request = ++listRequest.current;
    setRecordsLoading(true);
    try {
      const result = await api<List>(
        `admin/${module}?page=${target}${module === 'articles' ? `&q=${encodeURIComponent(articleQuery)}&state=${articleState}` : ''}`,
      );
      if (request !== listRequest.current) return result;
      setRows(result.items);
      setArticleCounts(result.counts ?? {});
      setTotal(result.total);
      setPage(target);
      return result;
    } finally {
      if (request === listRequest.current) setRecordsLoading(false);
    }
  }
  useEffect(() => {
    let active = true;
    fetch('/api/v1/auth/me')
      .then(async (response) => {
        const data = await response.json();
        if (!active) return;
        if (response.ok) {
          setUser(data.user);
          setCsrf(data.csrf);
        } else if (response.status !== 401)
          setNotice(data.error?.message ?? 'Service unavailable.');
      })
      .catch(() => active && setNotice('Unable to connect. Please try again.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!user) return;
    let timer = window.setTimeout(() => {}, 0);
    const logoutForInactivity = () => {
      void fetch('/api/v1/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'X-CSRF-Token': csrf },
      }).finally(() => {
        setUser(undefined);
        setRows([]);
        setEditing(false);
        setCsrf('');
        setNotice('You were signed out after 10 minutes of inactivity.');
      });
    };
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(logoutForInactivity, 10 * 60_000);
    };
    const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((event) => window.addEventListener(event, reset, { passive: true }));
    reset();
    return () => {
      window.clearTimeout(timer);
      events.forEach((event) => window.removeEventListener(event, reset));
    };
  }, [user, csrf]);
  useEffect(() => {
    if (user && view === 'content') void refresh(1).catch((error) => setNotice(error.message));
    if (user && view === 'content') {
      const params = new URLSearchParams(window.location.search),
        id = params.get('id');
      if (id && /^[0-9a-f-]{36}$/i.test(id))
        void api<ContentRecord>(`admin/${module}/${id}`)
          .then(open)
          .catch((error) => setNotice(error.message));
      else if (params.get('new') === '1') open();
    }
  }, [user, module, view, articleQuery, articleState]);
  async function run(task: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setNotice('');
    setFieldErrors({});
    try {
      await task();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to complete the request.');
    } finally {
      setBusy(false);
    }
  }
  function open(row?: ContentRecord) {
    setSelected(row);
    setInput(row ? pick(module, row.draft) : blank(module));
    setEditing(true);
    setComment('');
    setNotice('');
    setFieldErrors({});
  }
  function returnToLibrary(message: string) {
    setSelected(undefined);
    setInput(blank(module));
    setEditing(false);
    setComment('');
    setFieldErrors({});
    window.history.replaceState({}, '', window.location.pathname);
    setNotice(message);
  }
  async function action(name: string) {
    if (!selected) return;
    await run(async () => {
      const result = await api<ContentRecord>(`admin/${module}/${selected._id}/actions`, {
        action: name,
        version: selected.version,
        ...(name === 'save' ? { input } : {}),
        ...(name === 'reject' ? { comment } : {}),
      });
      await refresh();
      if (name === 'purge') {
        returnToLibrary('The archived item was permanently deleted.');
        return;
      }
      const published =
        result.state === 'published' &&
        (name === 'publish' || (name === 'save' && user?.role === 'admin'));
      if (published) {
        returnToLibrary(`${nameOf(result.draft)} was published successfully.`);
        return;
      }
      if (name === 'trash') {
        returnToLibrary(`${nameOf(result.draft)} was moved to Trash for 30 days.`);
        await refresh();
        return;
      }
      setSelected(result);
      setInput(pick(module, result.draft));
      setNotice(
        name === 'publish'
          ? user?.role === 'admin'
            ? 'Content published.'
            : 'Approved revision published.'
          : name === 'reject'
            ? 'Returned to the author with your feedback.'
            : name === 'save'
              ? user?.role === 'admin'
                ? 'Changes published.'
                : 'Draft saved.'
              : 'Record updated.',
      );
    });
  }
  const author = !!user && ['editor', 'admin'].includes(user.role);
  const own = !selected || selected.draft.authorId === user?.id;
  const canEdit =
    !!user &&
    author &&
    (user.role === 'admin' || own) &&
    (!selected ||
      (user.role === 'admin'
        ? ['draft', 'in_review', 'published'].includes(selected.state)
        : ['draft', 'published'].includes(selected.state)));
  const dirty = selected && JSON.stringify(input) !== JSON.stringify(pick(module, selected.draft));
  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void run(async () => {
      const result = await api<Session>('auth/login', {
        email: data.get('email'),
        password: data.get('password'),
      });
      setUser(result.user);
      setCsrf(result.csrf);
      setNotice('');
    });
  }
  const fields = moduleFields[module].filter((field) => field.key !== 'slug');
  const values = input as unknown as { [key: string]: string | number | RichDocument | undefined };
  const title = moduleTitles[module];
  const sidebarKeys = [
    'seoTitle',
    'seoDescription',
    'consentConfirmed',
    'consentEvidence',
    'permissionConfirmed',
    'permissionEvidence',
    'resultEvidence',
    'rightsConfirmed',
    'redactionConfirmed',
    'approvalEvidence',
    'displayOrder',
    'bylineName',
    'bylinePosition',
    'publicationApproved',
    'mailingListConsent',
  ];
  const navIcons: Record<string, typeof ArticleIcon> = {
    articles: ArticleIcon,
    statistics: ChartBarIcon,
    team: UsersIcon,
    'case-studies': BriefcaseIcon,
    reports: FilesIcon,
    partners: HandshakeIcon,
    testimonials: QuotesIcon,
  };
  const workspaceTitle =
    view === 'overview'
      ? 'Overview'
      : view === 'enquiries'
        ? 'Leads & requests'
        : view === 'profile'
          ? 'Profile & editors'
          : moduleTitles[module];
  const renderFields = (fields: Field[]) =>
    fields.map((field) => {
      const value = String(values[field.key] ?? '');
      const common = {
        className: 'form-control',
        disabled: !canEdit || busy || (field.key === 'slug' && !!selected?.live),
        required: ![
          'profileLink',
          'internalClientName',
          'consentEvidence',
          'permissionEvidence',
          'resultEvidence',
          'approvalEvidence',
          'website',
        ].includes(field.key),
        'aria-invalid': !!fieldErrors[field.key],
        'aria-describedby': fieldErrors[field.key] ? `${field.key}-error` : undefined,
        onChange: (
          event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
        ) =>
          setInput({
            ...input,
            ...(['title', 'name', 'label'].includes(field.key) && !selected?.live
              ? { slug: slugFromTitle(event.target.value) }
              : {}),
            [field.key]: field.type === 'number' ? Number(event.target.value) : event.target.value,
            ...(field.key === 'visibility' && event.target.value === 'private'
              ? { externalUrl: undefined }
              : {}),
          } as Input),
        value,
      };
      return (
        <label
          key={field.key}
          className={
            field.type === 'checkbox'
              ? 'admin-check-row md:col-span-full'
              : `field-label ${field.type === 'textarea' ? 'md:col-span-full' : ''}`
          }
        >
          {field.type === 'checkbox' ? (
            <>
              <input
                type="checkbox"
                checked={!!(input as unknown as Record<string, unknown>)[field.key]}
                disabled={!canEdit || busy}
                onChange={(e) => setInput({ ...input, [field.key]: e.target.checked } as Input)}
              />
              <span>{field.label}</span>
            </>
          ) : field.options ? (
            <>
              <span>{field.label}</span>
              <select {...common}>
                {field.options.map((option) => (
                  <option key={option} value={option}>
                    {field.key === 'category'
                      ? articleCategoryLabels[option as keyof typeof articleCategoryLabels]
                      : option}
                  </option>
                ))}
              </select>
            </>
          ) : field.type === 'textarea' ? (
            <>
              <span>{field.label}</span>
              <textarea {...common} rows={3} minLength={field.min} maxLength={field.max} />
            </>
          ) : (
            <>
              <span>{field.label}</span>
              <input
                {...common}
                type={field.type ?? 'text'}
                {...(field.type === 'number'
                  ? { min: field.min, max: field.max }
                  : { minLength: field.min, maxLength: field.max })}
                pattern={
                  field.key === 'slug'
                    ? '[a-z0-9]+(-[a-z0-9]+)*'
                    : field.key === 'value'
                      ? '-?[0-9]{1,12}(\\.[0-9]{1,8})?'
                      : undefined
                }
              />
            </>
          )}{' '}
          {fieldErrors[field.key] && (
            <span id={`${field.key}-error`} className="mt-2 block text-sm font-normal text-red-800">
              {fieldErrors[field.key]}
            </span>
          )}
          {field.key === 'value' && (
            <span className="mt-2 block text-xs font-normal text-muted">
              Keep the source value unrounded; choose display precision separately.
            </span>
          )}
          {field.key === 'sourceReference' && (
            <span className="mt-2 block text-xs font-normal text-muted">
              Internal evidence only. Never included in public responses.
            </span>
          )}
        </label>
      );
    });
  return (
    <div className={user ? 'admin-shell min-h-screen bg-soft' : 'min-h-screen bg-soft'}>
      {user && workspaceSearchOpen && (
        <WorkspaceSearch
          enquiriesAllowed={!!user.permissions?.enquiriesHandle}
          onClose={() => setWorkspaceSearchOpen(false)}
        />
      )}
      <a className="skip-link" href="#workspace">
        Skip to workspace
      </a>
      <header className="admin-topbar">
        <div className="admin-topbar-inner">
          {user ? (
            <div className="admin-topbar-title">
              <button
                type="button"
                className="admin-menu-toggle"
                aria-label="Open workspace navigation"
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen(true)}
              >
                <ListIcon size={22} aria-hidden="true" />
              </button>
              <div>
                <p className="admin-topbar-context">Operations workspace</p>
                <p className="admin-topbar-page">{workspaceTitle}</p>
              </div>
            </div>
          ) : (
            <div>
              <p className="eyebrow">LONG WING EXPRESS</p>
              <p className="mt-1 font-semibold">Staff access</p>
            </div>
          )}
          {user && (
            <button
              type="button"
              className="admin-nav-search text-sm text-muted"
              aria-haspopup="dialog"
              onClick={() => setWorkspaceSearchOpen(true)}
            >
              <MagnifyingGlassIcon size={18} aria-hidden="true" />
              Find workspace sections…
            </button>
          )}
          <div className="admin-topbar-actions">
            <a className="admin-site-link" href="/" target="_blank" rel="noopener noreferrer">
              <GlobeIcon size={17} aria-hidden="true" />
              <span>View website</span>
            </a>
            {user && <span className="admin-role-badge">{user.role}</span>}
          </div>
        </div>
      </header>
      <main id="workspace" className={user ? 'admin-workspace' : 'site-container py-8 md:py-10'}>
        {user && (
          <>
            {sidebarOpen && (
              <button
                className="admin-sidebar-scrim"
                type="button"
                aria-label="Close workspace navigation"
                onClick={() => setSidebarOpen(false)}
              />
            )}
            <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
              <div className="admin-sidebar-brand">
                <div>
                  <p>LONG WING EXPRESS</p>
                  <span>Control centre</span>
                </div>
                <button
                  type="button"
                  className="admin-sidebar-close"
                  aria-label="Close workspace navigation"
                  onClick={() => setSidebarOpen(false)}
                >
                  <XIcon size={20} aria-hidden="true" />
                </button>
              </div>
              <nav className="dashboard-navigation" aria-label="Workspace navigation">
                <p className="admin-nav-label">Workspace</p>
                <a href="/admin/dashboard" aria-current={view === 'overview' ? 'page' : undefined}>
                  <SquaresFourIcon size={20} aria-hidden="true" />
                  Overview
                </a>
                <p className="admin-nav-label">Content</p>
                {Object.entries(moduleNames)
                  .filter(
                    ([key]) =>
                      user.role === 'admin' || ['articles', 'statistics', 'partners'].includes(key),
                  )
                  .map(([key, label]) => (
                    <a
                      key={key}
                      href={`/admin/${key}`}
                      aria-current={view === 'content' && module === key ? 'page' : undefined}
                    >
                      {ReactIcon(navIcons[key])}
                      {label}
                    </a>
                  ))}
                <p className="admin-nav-label">Operations</p>
                {['editor', 'admin'].includes(user.role) && (
                  <a
                    href="/admin/enquiries"
                    aria-current={view === 'enquiries' ? 'page' : undefined}
                  >
                    <EnvelopeIcon size={20} aria-hidden="true" />
                    Leads & requests
                  </a>
                )}
                <p className="admin-nav-label">Account</p>
                <a href="/admin/profile" aria-current={view === 'profile' ? 'page' : undefined}>
                  <UsersIcon size={20} aria-hidden="true" />
                  Profile & editors
                </a>
              </nav>
              <p className="admin-sidebar-note">
                Editors submit drafts for approval. Administrator changes publish directly.
              </p>
              <div className="admin-account">
                <span className="admin-account-avatar" aria-hidden="true">
                  {user.name.trim().charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium">{user.name}</p>
                  <p className="mt-1 text-xs capitalize">{user.role} account</p>
                </div>
                <button
                  className="admin-signout"
                  aria-label="Sign out"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await api('auth/logout', {});
                      setUser(undefined);
                      setRows([]);
                      setEditing(false);
                      setCsrf('');
                    })
                  }
                >
                  <SignOutIcon size={19} aria-hidden="true" />
                </button>
              </div>
            </aside>
          </>
        )}
        <div className="min-w-0">
          {notice && (
            <p role="status" className="mb-6 rounded-md border border-line bg-white p-4">
              {notice}
            </p>
          )}
          {loading ? (
            <DashboardLoader />
          ) : !user ? (
            <section className="mx-auto max-w-md rounded-xl border border-line bg-white p-7 md:mt-12">
              <p className="eyebrow">STAFF ACCESS</p>
              <Heading level={1} className="mt-3">
                Welcome back
              </Heading>
              <p className="mt-3 text-muted">Sign in to manage Long Wing’s content.</p>
              <form className="mt-7 space-y-5" onSubmit={login}>
                <label className="field-label">
                  Email
                  <input
                    className="form-control"
                    type="email"
                    name="email"
                    autoComplete="username"
                    required
                  />
                </label>
                <label className="field-label">
                  Password
                  <input
                    className="form-control"
                    type="password"
                    name="password"
                    autoComplete="current-password"
                    required
                  />
                </label>
                <button className="button-primary w-full" disabled={busy}>
                  {busy ? 'Signing in…' : 'Sign in'}
                </button>
              </form>
            </section>
          ) : view === 'profile' ? (
            <StaffProfile user={user} csrf={csrf} />
          ) : view === 'overview' ? (
            <Dashboard />
          ) : view === 'enquiries' ? (
            <EnquiryWorkspace csrf={csrf} allowed={!!user.permissions?.enquiriesHandle} />
          ) : (
            <>
              {module === 'reports' && <InternalReports />}
              {module === 'testimonials' && user.role === 'admin' && (
                <section className="testimonial-invite-panel mt-7">
                  <div>
                    <p className="eyebrow">PRIVATE CLIENT LINK</p>
                    <p className="mt-2 font-semibold">Request a testimonial</p>
                    <p className="mt-2 text-sm text-muted">
                      Generate a single-use form link. It expires after 30 days and every response
                      enters review before publication.
                    </p>
                  </div>
                  <div className="testimonial-invite-actions">
                    {testimonialInvite && (
                      <div className="testimonial-link-stack min-w-0">
                        <label className="field-label">
                          Private form link
                          <input className="form-control" readOnly value={testimonialInvite.url} />
                        </label>
                        <a
                          className="testimonial-consent-link"
                          href={`/testimonial-consent?client=&email=&company=`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Open printable consent form
                        </a>
                      </div>
                    )}
                    <button
                      type="button"
                      className="button-secondary"
                      disabled={busy}
                      onClick={() =>
                        void run(async () => {
                          const result = await api<{ url: string; expiresAt: string }>(
                            'admin/testimonial-invites',
                            {},
                          );
                          setTestimonialInvite(result);
                          await navigator.clipboard?.writeText(result.url);
                          setNotice('Private testimonial link generated and copied.');
                        })
                      }
                    >
                      Generate private link
                    </button>
                  </div>
                </section>
              )}
              <div className="admin-module-heading mt-7 flex flex-wrap items-start justify-between gap-5">
                <div>
                  <p className="eyebrow">CONTENT WORKSPACE</p>
                  {editing && (
                    <button
                      className="nav-link mb-3 flex items-center gap-2"
                      onClick={() => {
                        if (
                          dirty &&
                          !window.confirm('Discard unsaved changes and return to the list?')
                        )
                          return;
                        setEditing(false);
                        setSelected(undefined);
                      }}
                    >
                      <ArrowLeftIcon size={16} aria-hidden="true" />
                      Back to {title.toLowerCase()}
                    </button>
                  )}
                  <Heading level={1} className="mt-3">
                    {editing
                      ? selected
                        ? `Edit ${nameOf(selected.draft)}`
                        : `Create ${module === 'team' ? 'team profile' : module === 'case-studies' ? 'case study' : module === 'statistics' ? 'statistic' : module === 'reports' ? 'report' : module === 'partners' ? 'partner logo' : module === 'testimonials' ? 'testimonial' : 'article'}`
                      : title}
                  </Heading>
                  <p className="mt-3 max-w-2xl text-muted">
                    {module === 'statistics'
                      ? 'Manage evidence, reporting periods and qualified public figures.'
                      : module === 'articles'
                        ? 'Write, review and publish Long Wing insights. Keep each article’s next step clear.'
                        : 'Create considered content with a clean, flexible editor.'}
                  </p>
                </div>
                {editing && canEdit ? (
                  <button className="button-primary" form="editorial-draft-form" disabled={busy}>
                    {busy
                      ? 'Saving…'
                      : user.role === 'admin'
                        ? selected
                          ? 'Publish changes'
                          : 'Publish'
                        : 'Save draft'}
                  </button>
                ) : user.role === 'admin' &&
                  selected?.state === 'in_review' &&
                  selected.draft.authorId !== user.id ? (
                  <button
                    className="button-primary"
                    disabled={busy}
                    onClick={() => void action('publish')}
                  >
                    Approve &amp; publish
                  </button>
                ) : (
                  author && (
                    <button className="button-primary" disabled={busy} onClick={() => open()}>
                      {module === 'articles' ? 'Create article' : 'New draft'}
                    </button>
                  )
                )}
              </div>
              <div
                className={`admin-content-layout mt-8 ${editing ? 'is-editing' : ''} ${module === 'articles' ? 'articles-workspace' : ''} ${module === 'statistics' ? 'statistics-workspace' : ''} ${module === 'partners' ? 'partners-workspace' : ''}`}
              >
                {module === 'articles' ? (
                  !editing &&
                  (recordsLoading ? (
                    <DashboardLoader label="Loading articles…" />
                  ) : (
                    <ArticleLibrary
                      rows={rows as ArticleListRow[]}
                      total={total}
                      page={page}
                      query={articleQuery}
                      state={articleState}
                      counts={articleCounts}
                      loading={recordsLoading}
                      busy={busy}
                      reviewer={user.role === 'admin'}
                      onSearch={setArticleQuery}
                      onState={setArticleState}
                      onOpen={(id) => {
                        const row = rows.find((row) => row._id === id);
                        if (row) open(row);
                      }}
                      onPage={(target) =>
                        void run(async () => {
                          await refresh(target);
                        })
                      }
                      onReload={() =>
                        void run(async () => {
                          await refresh();
                        })
                      }
                      onTrash={(row) =>
                        void run(async () => {
                          await api(`admin/articles/${row._id}/actions`, {
                            action: 'trash',
                            version: row.version,
                          });
                          await refresh();
                          setNotice(`${row.draft.title} was moved to Trash for 30 days.`);
                        })
                      }
                    />
                  ))
                ) : (
                  <section
                    className={`admin-module-library ${module === 'statistics' ? 'statistics-library' : ''} ${editing ? 'hidden' : ''}`}
                    aria-label={`${title} list`}
                  >
                    <div className="admin-library-toolbar">
                      <div>
                        <p className="text-sm font-semibold">{title}</p>
                        <p className="mt-1 text-xs text-muted">
                          {total} {total === 1 ? 'record' : 'records'} in this workspace
                        </p>
                      </div>
                      <button
                        className="button-secondary admin-library-reload"
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void run(async () => {
                            const data = await refresh();
                            if (selected) {
                              const fresh = data.items.find((row) => row._id === selected._id);
                              if (fresh) open(fresh);
                            }
                          })
                        }
                      >
                        <ArrowClockwiseIcon size={16} aria-hidden="true" />
                        Reload list
                      </button>
                    </div>
                    {recordsLoading ? (
                      <DashboardLoader label={`Loading ${title.toLowerCase()}…`} />
                    ) : !rows.length ? (
                      <p className="py-8 text-muted">
                        No {module} yet.{' '}
                        {author
                          ? 'Create your first draft to begin.'
                          : 'Submitted drafts will appear here.'}
                      </p>
                    ) : (
                      rows.map((row) => (
                        <button
                          key={row._id}
                          disabled={busy}
                          className={`${module === 'statistics' ? 'statistics-record' : module === 'partners' ? 'partner-record' : 'admin-record'} ${selected?._id === row._id ? 'is-selected' : ''}`}
                          onClick={() => open(row)}
                        >
                          {module === 'statistics' ? (
                            <>
                              <span className="statistics-record-value">
                                {(row.draft as StatisticInput).value}{' '}
                                <small>{(row.draft as StatisticInput).unit}</small>
                              </span>
                              <span className="statistics-record-copy">
                                <strong>{(row.draft as StatisticInput).qualifier}</strong>
                                <small>{nameOf(row.draft)}</small>
                              </span>
                            </>
                          ) : module === 'partners' ? (
                            <>
                              <span className="partner-record-copy">
                                <small>
                                  {(row.draft as PartnerInput).relationshipCategory.replaceAll(
                                    '-',
                                    ' ',
                                  )}
                                </small>
                                <strong>{(row.draft as PartnerInput).name}</strong>
                                {(row.draft as PartnerInput).website && (
                                  <span>{(row.draft as PartnerInput).website}</span>
                                )}
                                <span className="partner-record-meta">
                                  {row.state.replace('_', ' ')} · revision {row.draft.revision} ·{' '}
                                  {row.draft.authorName}
                                </span>
                              </span>
                              <span className="partner-record-logo">
                                {(row.draft as PartnerInput).logoId ? (
                                  <img
                                    src={`/api/v1/media/${(row.draft as PartnerInput).logoId}`}
                                    alt={`${(row.draft as PartnerInput).name} logo`}
                                    loading="lazy"
                                  />
                                ) : (
                                  <span>No logo</span>
                                )}
                              </span>
                            </>
                          ) : (
                            <span className="block break-words font-medium">
                              {nameOf(row.draft)}
                            </span>
                          )}
                          {module !== 'partners' && (
                            <span
                              className={module === 'statistics' ? 'statistics-record-meta' : ''}
                            >
                              <span className="mt-2 block text-sm text-muted">
                                {row.state.replace('_', ' ')} · revision {row.draft.revision}
                              </span>
                              <span className="mt-1 block text-xs text-muted">
                                {row.draft.authorName}
                              </span>
                              {!!row.live && row.state !== 'published' && (
                                <span className="mt-2 block text-sm text-brand">
                                  Last approved version is live
                                </span>
                              )}
                            </span>
                          )}
                        </button>
                      ))
                    )}
                    <div className="mt-5 flex justify-between gap-3">
                      <button
                        className="button-secondary"
                        disabled={page === 1 || busy}
                        onClick={() =>
                          void run(async () => {
                            await refresh(page - 1);
                          })
                        }
                      >
                        Previous
                      </button>
                      <button
                        className="button-secondary"
                        disabled={page * 12 >= total || busy}
                        onClick={() =>
                          void run(async () => {
                            await refresh(page + 1);
                          })
                        }
                      >
                        Next
                      </button>
                    </div>
                  </section>
                )}
                {editing && (
                  <section className="editor-workspace min-w-0">
                    <p className="mt-3 text-sm text-muted">
                      {user.role === 'admin'
                        ? 'Saving publishes administrator changes immediately after validation.'
                        : module === 'articles'
                          ? 'Draft content and its uploaded images stay private until independent approval.'
                          : 'Source evidence and working notes stay private. Only approved values and public qualifications are shown on the website.'}
                    </p>
                    <form
                      id="editorial-draft-form"
                      className={`admin-authoring-grid mt-6 ${module === 'articles' ? 'article-editor-wide' : ''} ${module === 'partners' ? 'partner-editor-wide' : ''} ${module === 'team' ? 'team-editor-wide' : ''}`}
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (selected) void action('save');
                        else
                          void run(async () => {
                            const result = await api<ContentRecord>(`admin/${module}`, input);
                            await refresh(1);
                            if (result.state === 'published')
                              returnToLibrary(
                                `${nameOf(result.draft)} was published successfully.`,
                              );
                            else {
                              setSelected(result);
                              setInput(pick(module, result.draft));
                              setNotice(
                                'Draft saved. Submit it when ready for independent review.',
                              );
                            }
                          });
                      }}
                    >
                      <div className="admin-authoring-main space-y-6">
                        <div className="rounded-md border border-line bg-soft px-4 py-3 text-sm">
                          <span className="text-muted">
                            {module === 'statistics' ||
                            module === 'partners' ||
                            ('visibility' in input && input.visibility === 'private')
                              ? 'Generated key'
                              : 'Generated URL'}
                          </span>
                          <p className="mt-1 break-all font-medium">
                            {module === 'statistics' ||
                            module === 'partners' ||
                            ('visibility' in input && input.visibility === 'private')
                              ? input.slug || 'title-generated-key'
                              : `/${module}/${input.slug || 'title-generated-url'}`}
                          </p>
                          {!!selected?.live && (
                            <p className="mt-1 text-xs text-muted">
                              {module === 'partners'
                                ? 'Published partner identifiers remain fixed when the name changes.'
                                : 'Published URLs remain fixed when the title changes.'}
                            </p>
                          )}
                        </div>
                        <div className="grid gap-5">
                          {module === 'statistics' ? (
                            <>
                              <StatisticDisplayFields
                                key={selected?._id ?? 'new'}
                                input={input as StatisticInput}
                                disabled={!canEdit || busy}
                                published={!!selected?.live}
                                onChange={(value) => setInput(value)}
                              />
                              <details className="rounded-lg border border-line p-5 md:col-span-2">
                                <summary className="cursor-pointer font-medium">
                                  Reporting period & source evidence
                                </summary>
                                <div className="mt-5 grid gap-5 md:grid-cols-2">
                                  {renderFields(
                                    fields.filter(
                                      (f) =>
                                        !sidebarKeys.includes(f.key) &&
                                        !['label', 'value', 'unit', 'qualifier'].includes(f.key),
                                    ),
                                  )}
                                </div>
                              </details>
                            </>
                          ) : (
                            renderFields(
                              module === 'partners'
                                ? fields
                                : module === 'team'
                                  ? fields.filter(
                                      (field) =>
                                        !sidebarKeys.includes(field.key) ||
                                        field.key === 'displayOrder',
                                    )
                                  : fields.filter((f) => !sidebarKeys.includes(f.key)),
                            )
                          )}
                        </div>
                        {module === 'partners' && (
                          <PartnerLogoControl
                            input={input as PartnerInput}
                            csrf={csrf}
                            disabled={!canEdit || busy}
                            onChange={setInput}
                          />
                        )}
                        {module === 'testimonials' && (input as TestimonialInput).imageId && (
                          <section className="admin-detail-card">
                            <p className="font-semibold">Submitted image or logo</p>
                            <img
                              className="testimonial-admin-image mt-4"
                              src={`/api/v1/media/${(input as TestimonialInput).imageId}`}
                              alt="Submitted testimonial portrait or logo"
                            />
                          </section>
                        )}
                        {module === 'articles' && (
                          <ArticleCoverControl
                            input={input as ArticleInput}
                            csrf={csrf}
                            disabled={!canEdit || busy}
                            onChange={setInput}
                          />
                        )}
                        {richFields[module].map((field) => (
                          <div key={field.key}>
                            {module === 'statistics' || module === 'team' ? (
                              <label className="field-label">
                                {module === 'team'
                                  ? 'About team member (optional)'
                                  : 'Internal working notes'}
                                <textarea
                                  className="form-control"
                                  rows={module === 'team' ? 5 : 6}
                                  maxLength={module === 'team' ? 2000 : 20000}
                                  disabled={!canEdit || busy}
                                  value={plainText(
                                    (input as unknown as Record<string, RichDocument>)[field.key] ??
                                      plainDocument(''),
                                  )}
                                  onChange={(event) =>
                                    setInput({
                                      ...input,
                                      [field.key]: plainDocument(event.target.value),
                                    } as Input)
                                  }
                                  aria-invalid={!!fieldErrors[field.key]}
                                  placeholder={
                                    module === 'team'
                                      ? 'Brief professional background, responsibilities or relevant experience.'
                                      : undefined
                                  }
                                />
                                <span className="mt-2 text-xs font-normal text-muted">
                                  {module === 'team'
                                    ? 'Optional public introduction. Plain text only.'
                                    : 'Optional private notes for calculations and review.'}
                                </span>
                              </label>
                            ) : (
                              <DeferredRichTextEditor
                                key={`${selected?._id ?? 'new'}-${field.key}`}
                                csrf={csrf}
                                disabled={!canEdit || busy}
                                label={field.label}
                                mediaScope={
                                  module === 'reports' &&
                                  'visibility' in input &&
                                  input.visibility === 'private'
                                    ? 'private-report'
                                    : 'editorial'
                                }
                                value={
                                  (input as unknown as Record<string, RichDocument>)[field.key]
                                }
                                fallback={module === 'articles' ? (input as ArticleInput).body : ''}
                                onChange={(doc, text) =>
                                  setInput({
                                    ...input,
                                    [field.key]: doc,
                                    ...(module === 'articles' ? { body: text } : {}),
                                  } as Input)
                                }
                              />
                            )}
                            {module === 'articles' && (
                              <p className="mt-2 text-xs text-muted">
                                The public table of contents is generated automatically from Heading
                                2 and Heading 3 sections in the main article body.
                              </p>
                            )}
                            {module !== 'team' && (
                              <MediaEvidence
                                document={
                                  (input as unknown as Record<string, RichDocument>)[field.key]
                                }
                                additionalIds={
                                  module === 'articles' && (input as ArticleInput).coverImageId
                                    ? [(input as ArticleInput).coverImageId!]
                                    : []
                                }
                              />
                            )}
                            {fieldErrors[field.key] && (
                              <p role="alert" className="text-sm text-red-800">
                                {fieldErrors[field.key]}
                              </p>
                            )}
                          </div>
                        ))}
                        {module === 'team' && (
                          <PortraitControl
                            input={input}
                            csrf={csrf}
                            disabled={!canEdit || busy}
                            onChange={setInput}
                          />
                        )}
                      </div>
                      <aside className="admin-authoring-aside space-y-5">
                        <section className="admin-detail-card">
                          <p className="font-semibold">Author</p>
                          <p className="mt-4 text-sm text-muted">Revision author</p>
                          <p className="mt-2 font-medium">
                            {selected?.draft.authorName ?? user.name}
                          </p>
                          <p className="mt-4 text-sm text-muted">
                            {selected
                              ? `Revision ${selected.draft.revision} · ${selected.state.replaceAll('_', ' ')}`
                              : 'New unpublished draft'}
                          </p>
                          {module === 'articles' && (
                            <p className="mt-3 text-sm text-muted">
                              Estimated reading time ·{' '}
                              <span className="font-medium text-ink">
                                {calculateReadingMinutes((input as ArticleInput).body || '')} min
                              </span>
                            </p>
                          )}
                          {module === 'articles' &&
                            selected?.state === 'published' &&
                            !!selected.live && (
                              <a
                                className="nav-link mt-3"
                                href={`/articles/${input.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                View live article ↗
                              </a>
                            )}
                        </section>
                        {module !== 'partners' && module !== 'team' && (
                          <section className="admin-detail-card space-y-5">
                            <p className="font-semibold">Publication details</p>
                            {renderFields(fields.filter((f) => sidebarKeys.includes(f.key)))}
                            {module === 'articles' && (
                              <div className="article-seo-preview">
                                <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                                  Search appearance preview
                                </p>
                                <p className="mt-4 text-xs text-muted">
                                  Long Wing Express · /articles/{input.slug || 'article-slug'}
                                </p>
                                <p className="mt-2 font-medium text-brand">
                                  {(input as ArticleInput).seoTitle ||
                                    (input as ArticleInput).title ||
                                    'Article title'}
                                </p>
                                <p className="mt-2 text-sm leading-relaxed text-muted">
                                  {(input as ArticleInput).seoDescription ||
                                    (input as ArticleInput).summary ||
                                    'Write a clear description for search results.'}
                                </p>
                              </div>
                            )}
                          </section>
                        )}
                        {module === 'reports' && (
                          <ReportControls
                            input={input}
                            csrf={csrf}
                            disabled={!canEdit || busy}
                            onChange={setInput}
                          />
                        )}
                        <section className="admin-detail-card">
                          <p className="font-semibold">Publishing workflow</p>
                          <p className="mt-3 text-sm leading-relaxed text-muted">
                            {user.role === 'admin'
                              ? selected?.draft.authorId !== user.id
                                ? 'Review and edit this editor submission before publishing it, or return it with requested changes.'
                                : 'Administrator content is published immediately when saved. Required evidence and media-rights checks still apply.'
                              : selected?.state === 'in_review'
                                ? 'This revision is awaiting independent review. Authoring is paused until a decision is recorded.'
                                : 'Save your draft, then submit it for administrator approval.'}
                          </p>

                          {canEdit && (
                            <button className="button-primary mt-5 w-full" disabled={busy}>
                              {busy
                                ? 'Saving…'
                                : user.role === 'admin'
                                  ? selected
                                    ? 'Publish changes'
                                    : 'Publish'
                                  : 'Save draft'}
                            </button>
                          )}
                        </section>
                      </aside>
                    </form>
                    {selected && (
                      <div className="mt-6 border-t border-line pt-6">
                        <div className="flex flex-wrap gap-3">
                          {user.role === 'editor' && own && selected.state === 'draft' && (
                            <button
                              className="button-secondary"
                              disabled={busy || !!dirty}
                              onClick={() => void action('submit')}
                            >
                              Submit for review
                            </button>
                          )}
                          {user.role === 'admin' &&
                            selected.state === 'in_review' &&
                            selected.draft.authorId !== user.id && (
                              <button
                                className="button-primary"
                                disabled={busy}
                                onClick={() => void action('publish')}
                              >
                                Approve & publish
                              </button>
                            )}
                          {user.role === 'admin' && selected.state === 'in_review' && own && (
                            <button
                              className="button-primary"
                              disabled={busy}
                              onClick={() => void action('publish')}
                            >
                              Publish now
                            </button>
                          )}
                          {user.role === 'admin' && !!selected.live && (
                            <button
                              className="button-secondary"
                              disabled={busy}
                              onClick={() => void action('archive')}
                            >
                              Withdraw from website
                            </button>
                          )}
                          {author && own && selected.state !== 'trashed' && (
                            <button
                              className="button-secondary"
                              disabled={busy}
                              onClick={() => void action('trash')}
                            >
                              Delete article
                            </button>
                          )}
                          {author && own && ['trashed', 'archived'].includes(selected.state) && (
                            <button
                              className="button-secondary"
                              disabled={busy}
                              onClick={() => void action('restore')}
                            >
                              Restore as draft
                            </button>
                          )}
                          {user.role === 'admin' && selected.state === 'trashed' && (
                            <button
                              className="button-danger"
                              disabled={busy}
                              onClick={() => {
                                if (
                                  window.confirm(
                                    'Permanently delete this item? This cannot be undone.',
                                  )
                                )
                                  void action('purge');
                              }}
                            >
                              Permanently delete
                            </button>
                          )}
                        </div>
                        {dirty && (
                          <p className="mt-3 text-sm text-muted">Save changes before submitting.</p>
                        )}
                        {user.role === 'admin' &&
                          selected.state === 'in_review' &&
                          selected.draft.authorId !== user.id && (
                            <div className="mt-5">
                              <label className="field-label">
                                Changes required
                                <textarea
                                  className="form-control"
                                  value={comment}
                                  maxLength={2000}
                                  onChange={(event) => setComment(event.target.value)}
                                />
                              </label>
                              <button
                                className="button-secondary mt-3"
                                disabled={busy || !comment.trim()}
                                onClick={() => void action('reject')}
                              >
                                Return to author
                              </button>
                            </div>
                          )}
                        <details className="mt-6">
                          <summary className="nav-link">Revision history</summary>
                          <ol className="mt-3 space-y-3">
                            {selected.history.map((event, i) => (
                              <li className="border-l border-line pl-4 text-sm" key={i}>
                                <span className="font-medium">{event.action}</span> ·{' '}
                                {new Date(event.at).toLocaleString()}
                                {event.comment && (
                                  <p className="mt-2 whitespace-pre-wrap text-muted">
                                    {event.comment}
                                  </p>
                                )}
                              </li>
                            ))}
                          </ol>
                        </details>
                      </div>
                    )}
                  </section>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
