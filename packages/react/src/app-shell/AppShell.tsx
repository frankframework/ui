'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { Link } from 'react-aria-components';
import type { LinkProps } from '../code/Link.js';
import { ArrowLeft, ChevronRight, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import {
  appLayout,
  appLogo,
  appLogoMarks,
  appRail,
  breadcrumb,
  navItem,
  pageHeader,
  railItem,
  sidebar,
  sidebarOverlayBelow,
  type AppLogoProduct,
  type AppLogoSize,
  type Environment,
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import { mergeRefs } from '../merge-props.js';
import type { AriaNativeProps, NativeProps } from '../native-props.js';
import { EnvStripe } from '../environment/Environment.js';
import { Tooltip } from '../overlay/Popover.js';
import { useControlled } from '../use-controlled.js';

export type { AppLogoProduct, AppLogoSize };

interface LayoutState {
  open: boolean;
  overlay: boolean;
  setOpen: (open: boolean) => void;
  sidebarId: string;
  /** The toggle gets focus back when the sidebar closes over the page. */
  registerToggle: (button: HTMLButtonElement | null) => void;
}

const LayoutContext = createContext<LayoutState | null>(null);

const overlayQuery = `(max-width: ${sidebarOverlayBelow - 0.02}px)`;
function subscribeToWidth(onChange: () => void) {
  const query = window.matchMedia(overlayQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** Narrow screen: the sidebar opens over the page. SSR-safe: false on the server. */
function useOverlay(): boolean {
  return useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(overlayQuery).matches,
    () => false,
  );
}

export interface AppLayoutProps extends NativeProps<'div'> {
  /** Shows the env stripe in this environment's colour. */
  environment?: Environment;
  /** An `<AppRail>`. */
  rail?: ReactNode;
  /** A `<Sidebar>`. */
  sidebar?: ReactNode;
  /** The page. */
  children?: ReactNode;
  /** Whether the sidebar shows (controlled). */
  sidebarOpen?: boolean;
  onSidebarOpenChange?: (open: boolean) => void;
  /** Text of the link that skips to the page, the first thing the Tab key reaches. Default: "Skip to content". */
  skipLinkLabel?: string;
}

/**
 * The frame of an app: the env stripe on top, then the app rail, the sidebar and the page.
 * Fills its parent: give that a height (`h-dvh`). Below 1024px the sidebar starts closed and opens over
 * the page; Escape, a click on the page or on a link in the sidebar closes it again.
 *
 * ```tsx
 * <AppLayout environment="test" rail={<AppRail>…</AppRail>} sidebar={<Sidebar>…</Sidebar>}>
 *   <Outlet />
 * </AppLayout>
 * ```
 */
export function AppLayout({
  environment,
  rail,
  sidebar,
  children,
  sidebarOpen,
  onSidebarOpenChange,
  skipLinkLabel,
  className,
  ref,
  ...props
}: AppLayoutProps) {
  const messages = useMessages();
  const overlay = useOverlay();
  const [open, setOpen] = useControlled(sidebarOpen, !overlay, onSidebarOpenChange);
  // The screen got narrower or wider: closed over the page, open next to it.
  const previousOverlay = useRef(overlay);
  useEffect(() => {
    if (previousOverlay.current === overlay) return;
    previousOverlay.current = overlay;
    setOpen(!overlay);
  });

  const sidebarId = useId();
  const mainId = useId();
  const main = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const registerToggle = useCallback((button: HTMLButtonElement | null) => {
    toggleRef.current = button;
  }, []);
  const root = useRef<HTMLDivElement>(null);
  const rootRef = useMemo(() => mergeRefs(root, ref), [ref]);
  useEffect(() => {
    const element = root.current;
    if (!element || !overlay || !open) return;
    function onKeyDown(event: KeyboardEvent) {
      // Not an Escape that did something already, like clearing a search in the sidebar.
      if (event.key !== 'Escape' || event.defaultPrevented || !root.current?.contains(event.target as Node)) return;
      setOpen(false);
      toggleRef.current?.focus();
    }
    function onClick(event: MouseEvent) {
      const target = event.target as HTMLElement;
      // Not in the rail: its toggle opened the sidebar with this very click.
      if (target.closest('[data-app-rail]')) return;
      // On the page, or on a link in the sidebar: the sidebar has done its job.
      if (!target.closest('[data-sidebar]') || target.closest('a')) setOpen(false);
    }
    // On the document: after the handlers of React, which listens on its root element.
    document.addEventListener('keydown', onKeyDown);
    element.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      element.removeEventListener('click', onClick);
    };
  }, [overlay, open, setOpen]);

  const styles = appLayout();
  return (
    <LayoutContext.Provider value={{ open, overlay, setOpen, sidebarId, registerToggle }}>
      <div {...props} ref={rootRef} className={styles.root({ class: className })}>
        <a
          href={`#${mainId}`}
          className={styles.skipLink()}
          onClick={(event) => {
            // Focus the page without changing the URL, which a router may watch.
            event.preventDefault();
            main.current?.focus();
          }}
        >
          {skipLinkLabel ?? messages.skipToContent}
        </a>
        {environment && <EnvStripe environment={environment} />}
        <div className={styles.frame()}>
          {rail}
          <div className={styles.body()}>
            {sidebar}
            <main ref={main} id={mainId} tabIndex={-1} className={styles.main()}>
              {children}
            </main>
          </div>
        </div>
      </div>
    </LayoutContext.Provider>
  );
}

export interface AppRailProps extends NativeProps<'div'> {
  /** Usually a link home with an `<AppLogo product="frank" />`. */
  brand?: ReactNode;
  /** `<RailItem>`s. */
  children?: ReactNode;
  /** At the bottom: a `<SidebarToggle />`, log out. */
  bottom?: ReactNode;
  /** Name of the navigation landmark. Default: "Main". */
  label?: string;
}

/**
 * The narrow bar on the left with the apps or main sections. Spec: design-system/components/app-rail.md
 *
 * ```tsx
 * <AppRail brand={<Link href="/" aria-label="Home"><AppLogo product="frank" /></Link>} bottom={<SidebarToggle />}>
 *   <RailItem label="Applications" href="/apps" current><LayoutGrid /></RailItem>
 * </AppRail>
 * ```
 */
export function AppRail({ brand, children, bottom, label, className, ...props }: AppRailProps) {
  const messages = useMessages();
  const styles = appRail();
  return (
    <div {...props} data-app-rail="" className={styles.root({ class: className })}>
      <div className={styles.top()}>
        <div className={styles.brand()}>{brand}</div>
        <nav className={styles.items()} aria-label={label ?? messages.mainNavigation}>
          {children}
        </nav>
      </div>
      <div className={styles.bottom()}>{bottom}</div>
    </div>
  );
}

export interface RailItemProps extends Omit<AriaNativeProps<HTMLElement>, 'onClick'>, Pick<LinkProps, 'onClick'> {
  /** Its name; shows as a tooltip on the right. */
  label: string;
  /** A link to this address; without it, a button. */
  href?: string;
  /** This link is the current page. */
  current?: boolean;
  /** The icon. */
  children: ReactNode;
  className?: string;
}

/** An icon in the app rail. Spec: design-system/components/rail-item.md */
export function RailItem({ label, href, current, children, className, ...props }: RailItemProps) {
  const classes = railItem({ class: className });
  return (
    <Tooltip content={label} placement="right">
      {href ? (
        <Link {...props} href={href} aria-label={label} aria-current={current ? 'page' : undefined} className={classes}>
          {children}
        </Link>
      ) : (
        <button {...props} type="button" aria-label={label} className={classes}>
          {children}
        </button>
      )}
    </Tooltip>
  );
}

/** Shows and hides the sidebar of the app layout around it. Put it in the rail: `bottom={<SidebarToggle />}`. */
export function SidebarToggle({ className, onClick, ref, ...props }: NativeProps<'button'>) {
  const messages = useMessages();
  const layout = useContext(LayoutContext);
  if (!layout) throw new Error('SidebarToggle must be inside an AppLayout.');
  const { open, setOpen, sidebarId, registerToggle } = layout;
  const button = useMemo(() => mergeRefs(registerToggle, ref), [registerToggle, ref]);
  const label = open ? messages.hideSidebar : messages.showSidebar;
  return (
    <Tooltip content={label} placement="right">
      <button
        {...props}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={sidebarId}
        ref={button}
        onClick={(event) => {
          onClick?.(event);
          setOpen(!open);
        }}
        className={railItem({ class: className })}
      >
        {open ? <PanelLeftClose aria-hidden="true" /> : <PanelLeftOpen aria-hidden="true" />}
      </button>
    </Tooltip>
  );
}

export interface SidebarProps extends NativeProps<'div', 'id'> {
  children?: ReactNode;
}

/**
 * The navigation of the current app or environment: a back link, the app, then nav items.
 * Spec: design-system/components/sidebar.md
 *
 * ```tsx
 * <Sidebar>
 *   <SidebarBack href="/apps">Applications</SidebarBack>
 *   <SidebarApp name="Documenten2Archief" product="framework" />
 *   <SidebarDivider />
 *   <SidebarNav label="Application">
 *     <NavItem href="/overview" current><LayoutDashboard /> Overview</NavItem>
 *   </SidebarNav>
 * </Sidebar>
 * ```
 */
export function Sidebar({ children, className, ...props }: SidebarProps) {
  const layout = useContext(LayoutContext);
  return (
    <div
      {...props}
      data-sidebar=""
      id={layout?.sidebarId}
      className={sidebar({ open: layout?.open ?? true, overlay: layout?.overlay ?? false }).root({ class: className })}
    >
      {children}
    </div>
  );
}

/** The link back to the overview at the top of the sidebar. */
export function SidebarBack({ className, children, ...props }: Omit<LinkProps, 'external'>) {
  return (
    <Link {...props} className={sidebar().back({ class: className })}>
      <ArrowLeft aria-hidden="true" />
      {children}
    </Link>
  );
}

export interface SidebarAppProps extends NativeProps<'div'> {
  name: string;
  /** Default: `framework`. */
  product?: AppLogoProduct;
}

/** The app the sidebar is about: its logo, name and product. */
export function SidebarApp({ name, product = 'framework', className, ...props }: SidebarAppProps) {
  const styles = sidebar();
  return (
    <div {...props} className={styles.app({ class: className })}>
      <AppLogo product={product} />
      <div className={styles.appText()}>
        <span className={styles.appName()}>{name}</span>
        <span className={styles.appType()}>{appLogoMarks[product].name}</span>
      </div>
    </div>
  );
}

/** A line between the parts of the sidebar. */
export function SidebarDivider({ className, ...props }: NativeProps<'hr'>) {
  return <hr {...props} className={sidebar().divider({ class: className })} />;
}

export interface SidebarNavProps extends NativeProps<'nav'> {
  /** Name of the landmark. Default: "Sidebar". */
  label?: string;
  /** `<NavItem>`s. */
  children?: ReactNode;
}

/** The links in the sidebar: a navigation landmark. */
export function SidebarNav({ label, className, children, ...props }: SidebarNavProps) {
  const messages = useMessages();
  return (
    <nav
      {...props}
      aria-label={label ?? props['aria-label'] ?? messages.sidebarNavigation}
      className={sidebar().nav({ class: className })}
    >
      {children}
    </nav>
  );
}

export interface NavItemProps extends Omit<LinkProps, 'className' | 'children' | 'external'> {
  /** This link is the current page. */
  current?: boolean;
  /** An icon and a label. */
  children: ReactNode;
  className?: string;
}

/** A link in the sidebar: an icon and a label. Spec: design-system/components/nav-item.md */
export function NavItem({ current, className, children, ...props }: NavItemProps) {
  return (
    <Link {...props} aria-current={current ? 'page' : undefined} className={navItem({ class: className })}>
      {children}
    </Link>
  );
}

export interface AppLogoProps extends NativeProps<'span'> {
  /** Default: `framework`. */
  product?: AppLogoProduct;
  /** 28 or 40 pixels. Default: 40. */
  size?: AppLogoSize;
}

/**
 * Logo of a Frank! product, as in the sidebar and the rail. Decoration: name the product next to it, or
 * give the link around it a label. Spec: design-system/components/app-logo.md
 */
export function AppLogo({ product = 'framework', size = 40, className, ...props }: AppLogoProps) {
  return (
    <span {...props} aria-hidden="true" className={appLogo({ size, mark: product === 'frank', class: className })}>
      {appLogoMarks[product].mark}
    </span>
  );
}

export interface BreadcrumbProps extends NativeProps<'nav'> {
  /** `<BreadcrumbItem>`s; the last one without `href` is the current page. */
  children: ReactNode;
  /** Name of the landmark. Default: "Breadcrumb". */
  label?: string;
}

/**
 * The path to the current page. Spec: design-system/components/breadcrumb.md
 *
 * ```tsx
 * <Breadcrumb>
 *   <BreadcrumbItem href="/apps">Applications</BreadcrumbItem>
 *   <BreadcrumbItem>Documenten2Archief</BreadcrumbItem>
 * </Breadcrumb>
 * ```
 */
export function Breadcrumb({ children, label, ...props }: BreadcrumbProps) {
  const messages = useMessages();
  return (
    <nav {...props} aria-label={label ?? props['aria-label'] ?? messages.breadcrumb}>
      <ol className={breadcrumb().list()}>{children}</ol>
    </nav>
  );
}

export interface BreadcrumbItemProps extends NativeProps<'li'> {
  /** A link to this address; without it, the current page. */
  href?: string;
  children: ReactNode;
}

/** A step in the breadcrumb. */
export function BreadcrumbItem({ href, className, children, ...props }: BreadcrumbItemProps) {
  const styles = breadcrumb();
  return (
    <li {...props} className={styles.item({ class: className })}>
      <ChevronRight className={styles.separator()} aria-hidden="true" />
      {href ? (
        <Link href={href} className={styles.link()}>
          {children}
        </Link>
      ) : (
        <span className={styles.current()} aria-current="page">
          {children}
        </span>
      )}
    </li>
  );
}

export interface PageHeaderProps extends NativeProps<'div', 'title'> {
  title: string;
  description?: string;
  /** A `<Breadcrumb>` above the title. */
  breadcrumb?: ReactNode;
  /** Before the title, like an env chip. */
  before?: ReactNode;
  /** After the title, like a status badge. */
  after?: ReactNode;
  /** Buttons on the right. */
  actions?: ReactNode;
}

/**
 * The title of a page, with an optional breadcrumb above and actions on the right.
 * Spec: design-system/components/page-header.md
 *
 * ```tsx
 * <PageHeader title="Applications" description="2 applications" actions={<Button>Create application</Button>} />
 * ```
 */
export function PageHeader({
  title,
  description,
  breadcrumb,
  before,
  after,
  actions,
  className,
  ...props
}: PageHeaderProps) {
  const styles = pageHeader();
  return (
    <div {...props} className={styles.root({ class: className })}>
      {breadcrumb}
      <div className={styles.row()}>
        <div className={styles.titles()}>
          <div className={styles.titleLine()}>
            {before}
            <h1 className={styles.title()}>{title}</h1>
            {after}
          </div>
          {description && <p className={styles.description()}>{description}</p>}
        </div>
        <div className={styles.actions()}>{actions}</div>
      </div>
    </div>
  );
}
