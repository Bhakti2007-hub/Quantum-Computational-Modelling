import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  Archive,
  Atom,
  BookOpen,
  Compass,
  Cpu,
  Hexagon,
  LineChart,
  Menu,
  RefreshCw,
  Sigma,
  TriangleAlert,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLab } from '../../hooks/useLabContext';
import { StatusBadge } from '../shared/StatusBadge';

interface NavItem {
  to: string;
  label: string;
  code: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Command Center', code: '01', icon: Compass },
  { to: '/observatory', label: 'Spin Observatory', code: '02', icon: Hexagon },
  { to: '/hamiltonian', label: 'Hamiltonian', code: '03', icon: Sigma },
  { to: '/frustration', label: 'Frustration Lab', code: '04', icon: TriangleAlert },
  { to: '/classical', label: 'Classical Sim', code: '05', icon: Activity },
  { to: '/quantum', label: 'Quantum Lab', code: '06', icon: Cpu },
  { to: '/phase-diagram', label: 'Phase Diagram', code: '07', icon: LineChart },
  { to: '/archive', label: 'Archive', code: '08', icon: Archive },
  { to: '/docs', label: 'Documentation', code: '09', icon: BookOpen },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { backendOnline, backendLoading, latencyMs, health, refreshBackend } = useLab();

  const currentNav = NAV_ITEMS.find((item) => item.to === location.pathname) ?? NAV_ITEMS[0];

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="flex flex-col gap-1 px-2.5 py-3">
      <div className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted/80">
        Research Modules
      </div>
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center justify-between rounded-md border px-2.5 py-2 text-[13px] transition-colors ${
                isActive
                  ? 'border-voltage-green/50 bg-forest-deep text-voltage-lime'
                  : 'border-transparent text-ink-muted hover:border-forest-border hover:bg-forest-elevated hover:text-ink-main'
              }`
            }
          >
            <span className="flex items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" />
              <span className="font-medium">{item.label}</span>
            </span>
            <span className="font-mono text-[10px] opacity-60">{item.code}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="lab-grid-bg flex min-h-screen w-full text-ink-main">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-forest-border bg-forest-secondary lg:flex">
        <div className="flex items-center gap-3 border-b border-forest-border px-4 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-voltage-green/60 bg-forest-deep text-voltage-lime">
            <Atom className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="truncate font-display text-sm font-semibold tracking-tight text-ink-main">
              Spin Systems Lab
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Frustrated Magnetism
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">{renderNavLinks()}</div>

        <div className="border-t border-forest-border p-3">
          <div className="rounded border border-forest-border bg-forest-black/70 p-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                Backend API
              </span>
              <button
                type="button"
                onClick={() => void refreshBackend()}
                title="Refresh backend connection"
                className="rounded p-1 text-ink-muted transition-colors hover:bg-forest-elevated hover:text-voltage-lime"
              >
                <RefreshCw className={`h-3 w-3 ${backendLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <StatusBadge
                tone={backendOnline ? 'green' : 'orange'}
                label={backendOnline ? 'Connected' : backendLoading ? 'Probing' : 'Offline'}
                dot
              />
              {latencyMs !== null && backendOnline && (
                <span className="font-mono text-[10px] text-ink-muted tabular-nums">
                  {latencyMs} ms
                </span>
              )}
            </div>
            <p className="mt-1.5 font-mono text-[10px] text-ink-muted/80">
              {health ? `v${health.version} · Phase ${health.phase}` : 'Waiting on :8000'}
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-black/70"
            />
            <motion.aside
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="absolute inset-y-0 left-0 flex w-[268px] flex-col border-r border-forest-border bg-forest-secondary"
            >
              <div className="flex items-center justify-between border-b border-forest-border px-4 py-4">
                <div className="flex items-center gap-2.5">
                  <Atom className="h-5 w-5 text-voltage-lime" />
                  <span className="font-display text-sm font-semibold">Spin Systems Lab</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded p-1 text-ink-muted hover:text-ink-main"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {renderNavLinks(() => setMobileOpen(false))}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-forest-border bg-forest-secondary/95 px-4 backdrop-blur-sm lg:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded border border-forest-border p-1.5 text-ink-muted hover:text-voltage-lime lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-voltage-green">
                  MOD-{currentNav.code}
                </span>
                <span className="text-forest-border">/</span>
                <h1 className="truncate font-display text-sm font-semibold text-ink-main sm:text-base">
                  {currentNav.label}
                </h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <StatusBadge tone="deep" label="Phase 1 Foundation" className="hidden sm:inline-flex" />
            <StatusBadge
              tone={backendOnline ? 'lime' : 'orange'}
              label={backendOnline ? 'API OK' : 'API Offline'}
              dot
            />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 lg:px-6 lg:py-6">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};
