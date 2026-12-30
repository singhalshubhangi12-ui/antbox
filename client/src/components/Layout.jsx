import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  CheckSquare,
  ScrollText,
  BarChart3,
  ShieldCheck,
  LogOut,
  RotateCcw,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  Info,
  Database,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Layout() {
  const {
    user,
    logout,
    resetDemoData,
    dashboardStats,
    dataFilter,
    setDataFilter,
    health,
    toasts,
    dismissToast,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/analyze', label: 'Ticket Analysis', icon: Sparkles },
    {
      to: '/review-queue',
      label: 'Review Queue',
      icon: CheckSquare,
      badge: dashboardStats.ticketsAwaitingReview,
    },
    { to: '/audit-log', label: 'Audit Log', icon: ScrollText },
    { to: '/trust-metrics', label: 'Trust Metrics', icon: BarChart3 },
  ];

  const pageTitleMap = {
    '/dashboard': 'Dashboard',
    '/analyze': 'Ticket Analysis',
    '/review-queue': 'Human Review Queue',
    '/audit-log': 'Audit Log',
    '/trust-metrics': 'Trust Metrics & Guardrails',
  };

  const currentTitle = pageTitleMap[location.pathname] || 'TrustFlow AI';

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 tracking-tight">TrustFlow AI</div>
            <div className="text-[11px] font-medium text-indigo-600">AI recommends, humans decide</div>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-slate-400 hover:text-slate-600"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3">
        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
          <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
            Workspace Team
          </div>
          <div className="text-xs font-semibold text-slate-800 truncate mt-0.5">
            {user?.teamName || 'Refunds & Escalations Team'}
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4" />
                {item.label}
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-amber-100 text-amber-800">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-2">
        <button
          onClick={resetDemoData}
          title="Resets demo records only; real tickets are preserved"
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data Only
        </button>
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-900 truncate">
              {user?.name || 'Ananya Sharma'}
            </div>
            <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
          </div>
          <button
            onClick={logout}
            title="Sign out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="hidden lg:block w-64 bg-white border-r border-slate-200 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 w-64 bg-white h-full border-r border-slate-200 shadow-xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold text-slate-900">{currentTitle}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Global Hybrid Data Filter */}
            <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              {[
                { key: 'all', label: 'All Data' },
                { key: 'demo', label: 'Demo Data' },
                { key: 'real', label: 'Real Data' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => setDataFilter(opt.key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    dataFilter === opt.key
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Storage & AI Mode Indicator */}
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
              <Database className="w-3 h-3 text-indigo-600" />
              {health.storageMode === 'mongodb' ? 'MongoDB Atlas' : 'Persistent Local DB'}
            </span>
            <span
              className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                health.aiConfigured
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              {health.aiConfigured ? `Gemini (${health.geminiModel || '2.5-flash'})` : 'Gemini Key Missing'}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-2.5 p-3.5 rounded-xl shadow-lg border text-xs font-medium bg-white ${
              toast.type === 'error'
                ? 'border-rose-200 text-rose-800'
                : toast.type === 'info'
                ? 'border-indigo-200 text-indigo-900'
                : 'border-emerald-200 text-emerald-900'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            ) : toast.type === 'info' ? (
              <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            )}
            <span className="flex-1">{toast.message}</span>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
