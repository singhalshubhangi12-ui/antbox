import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Info,
  ShieldAlert,
  PlusCircle,
  FolderSearch,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ConfidencePill,
  RiskBadge,
  StatusBadge,
  DataSourceBadge,
  AnalysisModeBadge,
} from '../components/StatusBadge';
import { EvidencePanel } from '../components/EvidencePanel';
import { ReviewActionModal } from '../components/ReviewActionModal';

export function TicketAnalysisPage() {
  const {
    tickets,
    policies,
    createAndAnalyzeTicket,
    analyzeExistingTicket,
    submitReview,
    addToast,
  } = useApp();

  const [mode, setMode] = useState('create'); // 'create' | 'existing'
  const [selectedExistingId, setSelectedExistingId] = useState('');

  // New Real Ticket Form State (all 12 fields)
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    ticketTitle: '',
    description: '',
    category: 'Refund Request',
    orderId: '',
    purchaseDate: '',
    productName: '',
    purchaseAmount: '',
    requestedRefundAmount: '',
    additionalNotes: '',
    policyText: policies[0]?.policyText || '',
  });

  const [analyzing, setAnalyzing] = useState(false);
  const [formError, setFormError] = useState('');
  const [resultTicket, setResultTicket] = useState(null);
  const [modalState, setModalState] = useState({ mode: null });

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFormError('');
  };

  const handleCreateAndAnalyze = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.customerName.trim()) {
      setFormError('Customer name is required.');
      return;
    }
    if (!form.ticketTitle.trim()) {
      setFormError('Ticket title is required.');
      return;
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      setFormError('Customer complaint / description must be at least 10 characters.');
      return;
    }
    if (form.customerEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail.trim())) {
      setFormError('Please enter a valid customer email address.');
      return;
    }

    const purchaseAmt = Number(form.purchaseAmount || 0);
    const refundAmt = Number(form.requestedRefundAmount || 0);
    if (Number.isNaN(purchaseAmt) || purchaseAmt < 0 || Number.isNaN(refundAmt) || refundAmt < 0) {
      setFormError('Purchase amount and requested refund amount must be non-negative numbers.');
      return;
    }

    setAnalyzing(true);
    try {
      const ticket = await createAndAnalyzeTicket({
        ...form,
        purchaseAmount: purchaseAmt,
        requestedRefundAmount: refundAmt,
      });
      setResultTicket(ticket);
      addToast(`Real ticket ${ticket.ticketId} saved to database and analysed.`, 'success');
    } catch (err) {
      setFormError(err.message || 'Failed to save and analyse ticket.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAnalyzeExisting = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!selectedExistingId) {
      setFormError('Please select an existing ticket from the database.');
      return;
    }

    setAnalyzing(true);
    try {
      const ticket = await analyzeExistingTicket(selectedExistingId);
      setResultTicket(ticket);
      addToast(`Ticket ${ticket.ticketId} re-analysed successfully.`, 'success');
    } catch (err) {
      setFormError(err.message || 'Failed to analyse existing ticket.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleQuickApprove = () => {
    if (!resultTicket?.analysis) return;
    const isHighStakes = Number(resultTicket.requestedRefundAmount) > 1000;
    const hasConflict =
      resultTicket.analysis.conflictingSources &&
      resultTicket.analysis.conflictingSources.length > 0;

    if (hasConflict) {
      addToast(
        'Automatic approval is blocked due to conflicting policy sources. Please use Edit or Reject after manual verification.',
        'error'
      );
      return;
    }

    if (isHighStakes) {
      setModalState({ mode: 'approve-confirm' });
      return;
    }

    handleConfirmModal({
      action: 'Approved',
      finalDecision: resultTicket.analysis.recommendation,
      correctionReason: 'Verified evidence and approved from Ticket Analysis',
    });
  };

  const handleConfirmModal = async (payload) => {
    const res = await submitReview(resultTicket.ticketId, payload);
    setResultTicket(res.ticket);
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => {
              setMode('create');
              setFormError('');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              mode === 'create'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Create and Analyse New Ticket (Real Data)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('existing');
              setFormError('');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              mode === 'existing'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FolderSearch className="w-3.5 h-3.5" />
            Analyse Existing Ticket ({tickets.length})
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Info className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>Real tickets persist in the database across restarts.</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Form */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
          {mode === 'create' ? (
            <form onSubmit={handleCreateAndAnalyze} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-sm font-semibold text-slate-900">New Customer Support Ticket</h2>
                <DataSourceBadge sourceType="real" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Customer Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.customerName}
                    onChange={(e) => updateField('customerName', e.target.value)}
                    placeholder="e.g., Arjun Rao"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Customer Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.customerEmail}
                    onChange={(e) => updateField('customerEmail', e.target.value)}
                    placeholder="arjun@example.com"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ticket Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.ticketTitle}
                    onChange={(e) => updateField('ticketTitle', e.target.value)}
                    placeholder="e.g., Refund request for damaged headset"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ticket Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => updateField('category', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Refund Request">Refund Request</option>
                    <option value="Billing Dispute">Billing Dispute</option>
                    <option value="Damaged Item">Damaged Item</option>
                    <option value="Subscription Cancellation">Subscription Cancellation</option>
                    <option value="Escalation">Escalation</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Customer Complaint / Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Describe the customer's issue, timeline, and refund request..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Order ID</label>
                  <input
                    type="text"
                    value={form.orderId}
                    onChange={(e) => updateField('orderId', e.target.value)}
                    placeholder="ORD-9921"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Purchase Date
                  </label>
                  <input
                    type="date"
                    value={form.purchaseDate}
                    onChange={(e) => updateField('purchaseDate', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={form.productName}
                    onChange={(e) => updateField('productName', e.target.value)}
                    placeholder="Wireless Headset"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Purchase Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.purchaseAmount}
                    onChange={(e) => updateField('purchaseAmount', e.target.value)}
                    placeholder="1200"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Requested Refund Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.requestedRefundAmount}
                    onChange={(e) => updateField('requestedRefundAmount', e.target.value)}
                    placeholder="800"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Relevant Refund Policy Text
                  </label>
                  <select
                    onChange={(e) => {
                      const found = policies.find((p) => p.id === e.target.value);
                      if (found) updateField('policyText', found.policyText);
                    }}
                    defaultValue=""
                    className="text-[11px] text-indigo-700 bg-indigo-50 border border-indigo-200 rounded px-2 py-0.5"
                  >
                    <option value="" disabled>
                      Insert sample policy...
                    </option>
                    {policies.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={form.policyText}
                  onChange={(e) => updateField('policyText', e.target.value)}
                  placeholder="Paste the applicable refund policy rules here..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Additional Notes (Optional)
                </label>
                <input
                  type="text"
                  value={form.additionalNotes}
                  onChange={(e) => updateField('additionalNotes', e.target.value)}
                  placeholder="Internal context, agent notes, or photo proof status..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {formError && (
                <div className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={analyzing}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition disabled:opacity-60"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving & Analysing with AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Save & Analyse Ticket
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleAnalyzeExisting} className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-semibold text-slate-900">
                  Analyse Existing Database Ticket
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Retrieves the stored ticket record and runs a fresh AI evaluation.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Ticket
                </label>
                <select
                  value={selectedExistingId}
                  onChange={(e) => setSelectedExistingId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Choose a ticket --</option>
                  {tickets.map((t) => (
                    <option key={t.ticketId} value={t.ticketId}>
                      [{t.sourceType.toUpperCase()}] {t.ticketId} — {t.customerName} (₹
                      {t.requestedRefundAmount})
                    </option>
                  ))}
                </select>
              </div>

              {selectedExistingId && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1">
                  {(() => {
                    const t = tickets.find((x) => x.ticketId === selectedExistingId);
                    if (!t) return null;
                    return (
                      <>
                        <div className="font-semibold text-slate-900">{t.ticketTitle}</div>
                        <p className="text-slate-600">{t.description}</p>
                        <div className="text-slate-500 pt-1">
                          Order: {t.orderId || 'Missing'} • Purchase Date:{' '}
                          {t.purchaseDate || 'Missing'}
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}

              {formError && (
                <div className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={analyzing}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition disabled:opacity-60"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analysing Ticket...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Analyse Selected Ticket
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Right: AI Analysis Output + Evidence */}
        <div className="lg:col-span-6 space-y-5">
          {!resultTicket || !resultTicket.analysis ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-indigo-400 mx-auto" />
              <h3 className="text-sm font-semibold text-slate-800">Ready for Analysis</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Submit a new real ticket or select an existing ticket on the left to view AI
                recommendations, confidence scores, risk level, and evidence.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-indigo-700">
                        {resultTicket.ticketId}
                      </span>
                      <DataSourceBadge sourceType={resultTicket.sourceType} />
                      <AnalysisModeBadge analysisMode={resultTicket.analysis.analysisMode} />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1">
                      {resultTicket.analysis.recommendation}
                    </h3>
                  </div>
                  <StatusBadge status={resultTicket.status} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                    <div className="text-[11px] font-medium text-slate-500">Confidence Score</div>
                    <div className="mt-1">
                      <ConfidencePill score={resultTicket.analysis.confidenceScore} />
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                    <div className="text-[11px] font-medium text-slate-500">Risk / Severity</div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <RiskBadge risk={resultTicket.analysis.riskLevel} />
                      {resultTicket.analysis.severityLevel && (
                        <span className="text-[11px] font-semibold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded">
                          {resultTicket.analysis.severityLevel} Severity
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 col-span-2 sm:col-span-1">
                    <div className="text-[11px] font-medium text-slate-500">Requested Refund</div>
                    <div className="text-sm font-bold text-slate-900 mt-1">
                      ₹{Number(resultTicket.requestedRefundAmount).toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Gemini Structured Triage Metadata */}
                {(resultTicket.analysis.complaintCategory ||
                  resultTicket.analysis.sentiment ||
                  resultTicket.analysis.priorityLevel) && (
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-lg bg-indigo-50/60 border border-indigo-100 p-2.5">
                      <div className="text-[10px] uppercase tracking-wider font-semibold text-indigo-600">
                        Category
                      </div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {resultTicket.analysis.complaintCategory || resultTicket.category}
                      </div>
                    </div>
                    <div className="rounded-lg bg-indigo-50/60 border border-indigo-100 p-2.5">
                      <div className="text-[10px] uppercase tracking-wider font-semibold text-indigo-600">
                        Sentiment
                      </div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {resultTicket.analysis.sentiment || 'Neutral'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-indigo-50/60 border border-indigo-100 p-2.5">
                      <div className="text-[10px] uppercase tracking-wider font-semibold text-indigo-600">
                        Priority
                      </div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {resultTicket.analysis.priorityLevel || 'Medium'}
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-700">Detailed Explanation</div>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 rounded-lg p-3 border border-slate-200">
                    {resultTicket.analysis.explanation}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 p-3 text-xs">
                  <div className="font-semibold text-slate-700">Recommended Next Action</div>
                  <div className="text-slate-600 mt-0.5">
                    {resultTicket.analysis.recommendedNextAction}
                  </div>
                </div>

                {resultTicket.status === 'Pending Review' || resultTicket.status === 'New' ? (
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleQuickApprove}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalState({ mode: 'edit' })}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition"
                      >
                        Edit Recommendation
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalState({ mode: 'reject' })}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                    <Link
                      to="/review-queue"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Review Queue
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-emerald-700 font-medium flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4" />
                      Decision recorded: {resultTicket.humanDecision}
                    </span>
                    <Link
                      to="/audit-log"
                      className="font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      View in Audit Log →
                    </Link>
                  </div>
                )}
              </div>

              <EvidencePanel ticket={resultTicket} />
            </>
          )}
        </div>
      </div>

      <ReviewActionModal
        ticket={resultTicket}
        mode={modalState.mode}
        onClose={() => setModalState({ mode: null })}
        onConfirm={handleConfirmModal}
      />
    </div>
  );
}
