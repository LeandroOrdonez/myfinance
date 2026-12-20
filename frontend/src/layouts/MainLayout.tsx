import { useReportPeriodState } from '../hooks/useReportPeriod';
import { Brand } from '../components/common/Brand';
import { NavLink, Link, Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  TrendingUp,
  ChartNoAxesCombined,
  Ellipsis,
  Lock,
  Activity,
  TriangleAlert,
  ChartColumn,
  Monitor,
  Sun,
  Moon,
  Check,
} from 'lucide-react';
import * as Menu from '@radix-ui/react-dropdown-menu';
import clsx from 'clsx';
import { PrivacyToggle } from '../components/common/PrivacyToggle';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { usePrivacyMode } from '../contexts/PrivacyContext';
import { FileUpload } from '../components/FileUpload';
import { statisticService } from '../services/statisticService';

const pages = [
  ['dashboard', 'Dashboard', LayoutDashboard],
  ['analytics', 'Analytics', ChartNoAxesCombined],
  ['transactions', 'Transactions', ArrowLeftRight],
  ['budgets', 'Budgets', Wallet],
  ['projections', 'Projections', TrendingUp],
] as const;

const tools = [
  ['/reports', 'More reports', ChartColumn],
  ['/financial-health', 'Financial health', Activity],
  ['/anomalies', 'Unusual activity', TriangleAlert],
] as const;

const themes = [
  ['system', 'System', Monitor],
  ['light', 'Light', Sun],
  ['dark', 'Dark', Moon],
] as const;

const titles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/analytics': 'Analytics',
  '/transactions': 'Transactions',
  '/budgets': 'Budgets',
  '/projections': 'Projections',
  '/reports': 'More reports',
  '/financial-health': 'Financial health',
  '/anomalies': 'Unusual activity',
};

async function refreshAfterUpload() {
  try {
    await statisticService.initializeStatistics();
  } catch (error) {
    console.error('Unable to refresh statistics', error);
  } finally {
    window.dispatchEvent(new Event('finance-data-updated'));
  }
}

export const MainLayout = () => {
  const { logout, userName } = useAuth();
  const { themePreference, setThemePreference } = useTheme();
  const { togglePrivacyMode } = usePrivacyMode();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const navigationType = useNavigationType();
  const reportPeriod = useReportPeriodState();
  const periodSearch = '?months=' + reportPeriod.months;
  const [analyticsSearch, setAnalyticsSearch] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const inTools = tools.some(([to]) => pathname.startsWith(to));

  useLayoutEffect(() => {
    const label = titles[pathname];
    if (label) {
      document.title = `${label} · MyFinance`;
      setAnnouncement(label);
    }
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  useEffect(() => {
    if (pathname === '/analytics') setAnalyticsSearch(search);
  }, [pathname, search]);

  const analyticsLink = (() => {
    const kept = new URLSearchParams(analyticsSearch);
    kept.delete('months');
    const extra = kept.toString();
    return periodSearch + (extra ? '&' + extra : '');
  })();

  const armed = useRef<number>();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        /^(input|textarea|select)$/i.test(target.tagName) ||
        target.isContentEditable ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      )
        return;
      const key = event.key.toLowerCase();
      if (event.shiftKey) {
        if (key === 'h') togglePrivacyMode();
        if (key === 'l') logout();
        return;
      }
      window.clearTimeout(armed.current);
      if (key === 'g') {
        armed.current = window.setTimeout(() => {
          armed.current = undefined;
        }, 700);
        return;
      }
      if (!armed.current) return;
      armed.current = undefined;
      const dest = { d: 'dashboard', a: 'analytics', t: 'transactions', b: 'budgets', p: 'projections' }[key];
      if (dest) {
        event.preventDefault();
        navigate(dest === 'analytics' ? '/analytics' + analyticsLink : '/' + dest + (dest === 'dashboard' ? periodSearch : ''));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(armed.current);
    };
  }, [navigate, periodSearch, analyticsLink, togglePrivacyMode, logout]);

  return (
    <>
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <header className="app-bar">
        <div className="frame app-bar-inner flex flex-wrap items-center justify-between gap-y-2 py-2.5 lg:py-3">
          <Link to={'/dashboard' + periodSearch}>
            <Brand />
          </Link>
          <nav aria-label="Main" className="app-nav">
            {pages.map(([path, label, Icon]) => (
              <NavLink
                key={path}
                to={{
                  pathname: '/' + path,
                  search: path === 'analytics' ? analyticsLink : path === 'dashboard' ? periodSearch : '',
                }}
              >
                <Icon size={17} aria-hidden="true" className="sm:hidden" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <FileUpload onUploadSuccess={refreshAfterUpload} />
            <PrivacyToggle />
            <Menu.Root>
              <Menu.Trigger
                aria-label="More pages and settings"
                data-tip="More"
                className={clsx('icon-button icon-button--wide', inTools && 'is-current')}
              >
                <Ellipsis size={20} />
                <span className="hidden sm:inline text-sm font-semibold">More</span>
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Content sideOffset={7} align="end" className="app-menu">
                  <Menu.Label className="text-xs muted max-w-48 truncate px-3 py-2">{userName}</Menu.Label>
                  {tools.map(([to, label, Icon]) => (
                    <Menu.Item key={to} asChild>
                      <NavLink to={to === '/reports' ? to + periodSearch : to}>
                        <Icon size={17} />
                        {label}
                        <Check size={15} className="menu-check" aria-hidden="true" />
                      </NavLink>
                    </Menu.Item>
                  ))}
                  <Menu.Separator className="my-1 border-t border-[var(--color-border)]" />
                  <Menu.Label className="text-xs muted px-3 py-1">Appearance</Menu.Label>
                  <Menu.RadioGroup
                    value={themePreference}
                    onValueChange={(value) =>
                      setThemePreference(value as Parameters<typeof setThemePreference>[0])
                    }
                  >
                    {themes.map(([value, label, Icon]) => (
                      <Menu.RadioItem key={value} value={value} className="app-menu-item">
                        <Icon size={17} />
                        {label}
                        <Menu.ItemIndicator className="menu-check">
                          <Check size={15} />
                        </Menu.ItemIndicator>
                      </Menu.RadioItem>
                    ))}
                  </Menu.RadioGroup>
                  <Menu.Separator className="my-1 border-t border-[var(--color-border)]" />
                  <Menu.Label className="text-xs muted px-3 py-2 leading-5">
                    Shortcuts: g then d/a/t/b/p to navigate, ⇧H hide amounts, ⇧L lock screen
                  </Menu.Label>
                  <Menu.Item onSelect={logout}>
                    <Lock size={17} />
                    Lock screen
                  </Menu.Item>
                </Menu.Content>
              </Menu.Portal>
            </Menu.Root>
          </div>
        </div>
      </header>
      <main id="content" key={pathname} className="frame pb-10 pt-6 sm:pt-8 page-enter">
        <Outlet context={reportPeriod} />
      </main>
    </>
  );
};
