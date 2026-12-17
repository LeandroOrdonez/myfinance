import { Brand } from '../components/common/Brand';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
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
} from 'lucide-react';
import * as Menu from '@radix-ui/react-dropdown-menu';
import { PrivacyToggle } from '../components/common/PrivacyToggle';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { useAuth } from '../contexts/AuthContext';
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
  ['/anomalies', 'Anomalies', TriangleAlert],
] as const;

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
  const { pathname, search } = useLocation();
  const duration = new URLSearchParams(search).get('months');
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <header className="app-bar">
        <div className="frame flex flex-wrap items-center justify-between gap-y-2 py-2.5 lg:py-3">
          <Link to="/dashboard">
            <Brand />
          </Link>
          <nav aria-label="Main" className="app-nav">
            {pages.map(([path, label, Icon]) => (
              <NavLink
                key={path}
                to={{
                  pathname: '/' + path,
                  search: duration && ['analytics', 'dashboard'].includes(path) ? 'months=' + duration : '',
                }}
              >
                <Icon size={17} aria-hidden="true" className="sm:hidden" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-0.5 sm:gap-1">
            <FileUpload onUploadSuccess={refreshAfterUpload} />
            <PrivacyToggle />
            <ThemeToggle />
            <Menu.Root>
              <Menu.Trigger aria-label="More options" className="icon-button">
                <Ellipsis size={20} />
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Content sideOffset={7} align="end" className="app-menu">
                  <Menu.Label className="text-xs muted max-w-48 truncate px-3 py-2">{userName}</Menu.Label>
                  {tools.map(([to, label, Icon]) => (
                    <Menu.Item key={to} asChild>
                      <Link to={to}>
                        <Icon size={17} />
                        {label}
                      </Link>
                    </Menu.Item>
                  ))}
                  <Menu.Separator className="my-1 border-t border-[var(--color-border)]" />
                  <Menu.Item onSelect={logout}>
                    <Lock size={17} />
                    Lock app
                  </Menu.Item>
                </Menu.Content>
              </Menu.Portal>
            </Menu.Root>
          </div>
        </div>
      </header>
      <main className="frame pb-10 pt-5 sm:pt-7">
        <Outlet />
      </main>
    </>
  );
};
