import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ShieldAlert,
  FileCheck2,
  ArrowRight,
  Sparkles,
  XCircle,
  Layers,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge, ConfidencePill, DataSourceBadge } from '../components/StatusBadge';

export function DashboardPage() {
  const { dashboardStats, dataFilter, loading } = useApp();
  const {
    totalTickets,
    ticketsAnalysed,
    approvedRecommendations,
    rejectedRecommendations,
    ticketsAwaitingReview,
    humanOverrideRate,
    approvalRate,
    uncertainCases,
    correctedRecommendations,
    ticketVolumeBySource,
    confidenceDistribution,
    recentActivity,
  } = dashboardStats;

  const filterLabel =
    dataFilter === 'demo'
      ? 'Demo Data Only'
      : dataFilter === 'real'
      ? 'Real Data Only'
      : 'All Data (Demo + Real)';

  const statCards = [
    {
      label: 'Total Tickets',
      value: totalTickets,
      sub: `${ticketsAnalysed} analysed by AI`,
      icon: Layers,
      color: 'text-slate-700 bg-slate-100',
    },
    {
      label: 'Tickets Awaiting Review',
      value: ticketsAwaitingReview,
      sub: 'Pending human decision',
      icon: Clock,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Approved Recommendations',
      value: approvedRecommendations,
      sub: `${approvalRate}% of reviewed`,
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Rejected Recommendations',
      value: rejectedRecommendations,
      sub: 'Overridden as incorrect',
      icon: XCircle,
      color: 'text-rose-600 bg-rose-50',
    },
    {
      label: 'Tickets Analysed',
      value: ticketsAnalysed,
      sub: `${uncertainCases} low-confidence (<70%)`,
      icon: FileCheck2,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Human Override Rate',
      value: `${humanOverrideRate}%`,
      sub: `${correctedRecommendations} rejected or edited`,
      icon: ShieldAlert,
      color: 'text-purple-600 bg-purple-50',
    },
  ];

  const maxBucketCount = Math.max(
    1,
    ...(confidenceDistribution || []).map((b) => b.count || 0)
  );
  const totalVol = (ticketVolumeBySource?.demo || 0) + (ticketVolumeBySource?.real || 0);

  return (
    <div className="space-y-6">
      {/* Scope Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              Hybrid Support Intelligence Overview
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {filterLabel}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Statistics are calculated dynamically from the database. Use the top filter to isolate
            Demo vs. Real tickets.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/analyze"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Create / Analyse Ticket
          </Link>
          <Link
            to="/review-queue"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition"
          >
            Review Queue ({ticketsAwaitingReview})
          </Link>
        </div>
      </div>

      {dataFilter === 'all' && (
        <div className="rounded-xl bg-slate-100 border border-slate-200 px-4 py-2.5 flex items-center gap-2 text-xs text-slate-700">
          <Info className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>
            Showing combined metrics for <strong>{ticketVolumeBySource?.demo || 0} Demo</strong> and{' '}
            <strong>{ticketVolumeBySource?.real || 0} Real</strong> tickets. Switch to{' '}
            <strong>Real Data</strong> in the header to view production-only metrics.
          </span>
        </div>
      )}

      {/* 6 Dynamic Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-2xl font-bold text-slate-900">
                  {loading ? '—' : card.value}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">{card.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ticket Volume by Data Source */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">Ticket Volume by Source</h3>
            <p className="text-xs text-slate-500">Demo vs. Real user-entered records</p>
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-700">Real Tickets (REAL)</span>
                <span className="font-bold text-emerald-700">{ticketVolumeBySource?.real || 0}</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{
                    width: `${totalVol > 0 ? ((ticketVolumeBySource?.real || 0) / totalVol) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-700">Demo Tickets (DEMO)</span>
                <span className="font-bold text-slate-700">{ticketVolumeBySource?.demo || 0}</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-slate-500 rounded-full"
                  style={{
                    width: `${totalVol > 0 ? ((ticketVolumeBySource?.demo || 0) / totalVol) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Approval vs Override Rate */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">Approval & Override Rates</h3>
            <p className="text-xs text-slate-500">Human decisions on analysed tickets</p>
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-700">AI Approval Rate</span>
                <span className="font-bold text-emerald-700">{approvalRate}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${approvalRate}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-700">Human Override Rate</span>
                <span className="font-bold text-purple-700">{humanOverrideRate}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-500 rounded-full"
                  style={{ width: `${humanOverrideRate}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Confidence Distribution */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">Confidence Distribution</h3>
            <p className="text-xs text-slate-500">Spread across analysed tickets</p>
          </div>
          <div className="space-y-2.5">
            {(confidenceDistribution || []).map((b) => (
              <div key={b.bucket} className="flex items-center gap-3 text-xs">
                <span className="w-16 font-medium text-slate-600 shrink-0">{b.bucket}</span>
                <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${(b.count / maxBucketCount) * 100}%` }}
                  />
                </div>
                <span className="w-6 text-right font-semibold text-slate-800">{b.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Recent Activity</h3>
            <p className="text-xs text-slate-500">Latest tickets in the selected data scope</p>
          </div>
          <Link
            to="/review-queue"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View Queue
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentActivity.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No tickets found in this data filter. Create a new real ticket in Ticket Analysis to get
            started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Ticket ID</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Title / Issue</th>
                  <th className="py-3 px-4">AI Recommendation</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {recentActivity.map((t) => (
                  <tr key={t.ticketId} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-semibold text-indigo-700 whitespace-nowrap">
                      {t.ticketId}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <DataSourceBadge sourceType={t.sourceType} />
                    </td>
                    <td
                      className="py-3 px-4 text-slate-700 max-w-[210px] truncate"
                      title={t.ticketTitle || t.description}
                    >
                      {t.ticketTitle || t.description}
                    </td>
                    <td className="py-3 px-4 text-slate-800 font-medium max-w-[170px] truncate">
                      {t.analysis?.recommendation || 'Not analysed yet'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <ConfidencePill score={t.analysis?.confidenceScore} />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(t.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
