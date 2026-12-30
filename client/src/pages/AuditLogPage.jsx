import { useState, useMemo } from 'react';
import { Search, ScrollText, CheckCircle2, XCircle, Edit3, Calendar } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ConfidencePill, DataSourceBadge } from '../components/StatusBadge';

export function AuditLogPage() {
  const { auditLogs } = useApp();
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      if (actionFilter !== 'All' && log.humanAction !== actionFilter) return false;
      if (dateFilter) {
        const logDate = new Date(log.createdAt).toISOString().slice(0, 10);
        if (logDate !== dateFilter) return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          log.ticketId.toLowerCase().includes(q) ||
          (log.customerName || '').toLowerCase().includes(q) ||
          log.originalRecommendation.toLowerCase().includes(q) ||
          log.correctionReason.toLowerCase().includes(q) ||
          log.finalRecommendation.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [auditLogs, search, actionFilter, dateFilter]);

  const actionBadge = (action) => {
    const styles = {
      Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
      Edited: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    };
    const icons = {
      Approved: <CheckCircle2 className="w-3.5 h-3.5" />,
      Rejected: <XCircle className="w-3.5 h-3.5" />,
      Edited: <Edit3 className="w-3.5 h-3.5" />,
    };
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
          styles[action] || 'bg-slate-100 text-slate-700 border-slate-200'
        }`}
      >
        {icons[action]}
        {action}
      </span>
    );
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-fit">
          {['All', 'Approved', 'Edited', 'Rejected'].map((act) => (
            <button
              key={act}
              onClick={() => setActionFilter(act)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                actionFilter === act
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {act}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="pl-8 pr-2.5 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket ID, customer, reason..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Database Audit Trail ({filteredLogs.length})
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Filtered by active header Data Source &amp; controls above
          </span>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No audit records match your current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Ticket ID</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Original AI Recommendation</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Human Action</th>
                  <th className="py-3 px-4">Correction Reason</th>
                  <th className="py-3 px-4">Human Decision</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredLogs.map((log, idx) => (
                  <tr key={`${log.ticketId}-${idx}`} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4 font-semibold text-indigo-700 whitespace-nowrap">
                      {log.ticketId}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <DataSourceBadge sourceType={log.sourceType} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-800 whitespace-nowrap">
                      {log.customerName || 'Customer'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-800 max-w-[170px]">
                      {log.originalRecommendation}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <ConfidencePill score={log.confidenceScore} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {actionBadge(log.humanAction)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-[200px]">
                      {log.correctionReason}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900 max-w-[190px]">
                      {log.finalRecommendation}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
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
