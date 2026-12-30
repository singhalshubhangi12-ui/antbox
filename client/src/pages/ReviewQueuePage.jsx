import { useState, useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  Edit3,
  Search,
  ChevronDown,
  ChevronUp,
  Inbox,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  StatusBadge,
  RiskBadge,
  ConfidencePill,
  DataSourceBadge,
  AnalysisModeBadge,
} from '../components/StatusBadge';
import { EvidencePanel } from '../components/EvidencePanel';
import { ReviewActionModal } from '../components/ReviewActionModal';

export function ReviewQueuePage() {
  const { tickets, submitReview, deleteTicket, addToast } = useApp();
  const [filterTab, setFilterTab] = useState('Pending Review');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [modalState, setModalState] = useState({ ticket: null, mode: null });

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (filterTab === 'Pending Review' && t.status !== 'Pending Review' && t.status !== 'New') {
        return false;
      }
      if (filterTab === 'Reviewed' && (t.status === 'Pending Review' || t.status === 'New')) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          t.ticketId.toLowerCase().includes(q) ||
          (t.ticketTitle || '').toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          (t.customerName || '').toLowerCase().includes(q) ||
          (t.analysis?.recommendation || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tickets, filterTab, search]);

  const handleApproveClick = async (ticket) => {
    if (!ticket.analysis) {
      addToast('Please analyse this ticket before approving.', 'error');
      return;
    }
    const hasConflict =
      ticket.analysis.conflictingSources && ticket.analysis.conflictingSources.length > 0;
    const isHighStakes = Number(ticket.requestedRefundAmount) > 1000;

    if (hasConflict) {
      addToast(
        'Automatic approval is blocked due to conflicting policy sources. Please review both sources and use Edit or Reject.',
        'error'
      );
      setExpandedId(ticket.ticketId);
      return;
    }

    if (isHighStakes) {
      setModalState({ ticket, mode: 'approve-confirm' });
      return;
    }

    await submitReview(ticket.ticketId, {
      action: 'Approved',
      finalDecision: ticket.analysis.recommendation,
      correctionReason: 'Human verified evidence and approved AI recommendation',
    });
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-fit">
          {['Pending Review', 'Reviewed', 'All'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                filterTab === tab
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ticket ID, customer, issue..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {filteredTickets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-2">
          <Inbox className="w-9 h-9 text-slate-400 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-800">No tickets in this view</h3>
          <p className="text-xs text-slate-500">
            {filterTab === 'Pending Review'
              ? 'All pending tickets have been reviewed! Create a new ticket in Ticket Analysis to test more.'
              : 'Try adjusting your search query or filter tab.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTickets.map((ticket) => {
            const isExpanded = expandedId === ticket.ticketId;
            const analysis = ticket.analysis;
            const isPending = ticket.status === 'Pending Review' || ticket.status === 'New';

            return (
              <div
                key={ticket.ticketId}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
              >
                <div className="p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                          {ticket.ticketId}
                        </span>
                        <DataSourceBadge sourceType={ticket.sourceType} />
                        {analysis && <AnalysisModeBadge analysisMode={analysis.analysisMode} />}
                        <span className="text-xs font-semibold text-slate-900">
                          {ticket.customerName}
                        </span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs text-slate-500">{ticket.category}</span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-800">
                          ₹{Number(ticket.requestedRefundAmount).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900">{ticket.ticketTitle}</div>
                      <p className="text-xs text-slate-600 leading-relaxed">{ticket.description}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {analysis && <RiskBadge risk={analysis.riskLevel} />}
                      <StatusBadge status={ticket.status} />
                      {ticket.sourceType === 'real' && (
                        <button
                          type="button"
                          onClick={() => deleteTicket(ticket.ticketId)}
                          title="Delete real ticket"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* AI Summary Strip */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">AI Recommendation</div>
                      <div className="text-xs font-semibold text-slate-900 mt-0.5">
                        {analysis?.recommendation || 'Not analysed yet'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">Confidence Score</div>
                      <div className="mt-1">
                        <ConfidencePill score={analysis?.confidenceScore} />
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">Next Action</div>
                      <div className="text-xs text-slate-700 mt-0.5">
                        {analysis?.recommendedNextAction || 'Run AI analysis first'}
                      </div>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : ticket.ticketId)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="w-4 h-4" />
                          Hide Evidence & Explainability
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" />
                          Inspect Evidence & Policy Sources ({analysis?.evidence?.length || 0})
                        </>
                      )}
                    </button>

                    {isPending ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleApproveClick(ticket)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve Recommendation
                        </button>
                        <button
                          type="button"
                          onClick={() => setModalState({ ticket, mode: 'edit' })}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit Recommendation
                        </button>
                        <button
                          type="button"
                          onClick={() => setModalState({ ticket, mode: 'reject' })}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject Recommendation
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">Final Decision: </span>
                        {ticket.humanDecision}
                      </div>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/50 p-5">
                    <EvidencePanel ticket={ticket} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ReviewActionModal
        ticket={modalState.ticket}
        mode={modalState.mode}
        onClose={() => setModalState({ ticket: null, mode: null })}
        onConfirm={async (payload) => {
          await submitReview(modalState.ticket.ticketId, payload);
        }}
      />
    </div>
  );
}
