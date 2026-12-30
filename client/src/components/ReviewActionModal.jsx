import { useState, useEffect } from 'react';
import { X, ShieldAlert, AlertTriangle } from 'lucide-react';

export function ReviewActionModal({ ticket, mode, onClose, onConfirm }) {
  const [finalDecision, setFinalDecision] = useState('');
  const [correctionReason, setCorrectionReason] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const rec = ticket?.analysis?.recommendation || '';
  const conf = ticket?.analysis?.confidenceScore ?? 0;

  useEffect(() => {
    if (!ticket) return;
    if (mode === 'edit') {
      setFinalDecision(rec);
    } else if (mode === 'reject') {
      setFinalDecision('Reject refund / Override AI recommendation');
    } else {
      setFinalDecision(rec);
    }
    setCorrectionReason('');
    setError('');
  }, [ticket, mode, rec]);

  if (!ticket || !mode) return null;

  const isApproveConfirm = mode === 'approve-confirm';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isApproveConfirm && !correctionReason.trim()) {
      setError('Please enter a reason for rejecting or editing the AI recommendation.');
      return;
    }
    if (!isApproveConfirm && !finalDecision.trim()) {
      setError('Please specify the corrected final decision.');
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm({
        action: isApproveConfirm ? 'Approved' : mode === 'reject' ? 'Rejected' : 'Edited',
        finalDecision: finalDecision.trim(),
        correctionReason:
          correctionReason.trim() ||
          'Explicit Team Lead approval after verifying high-stakes refund details',
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save decision.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            {isApproveConfirm ? (
              <ShieldAlert className="w-5 h-5 text-indigo-600" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            )}
            <h3 className="text-base font-semibold text-slate-900">
              {isApproveConfirm
                ? `Confirm High-Stakes Approval (${ticket.ticketId})`
                : mode === 'reject'
                ? `Reject AI Recommendation (${ticket.ticketId})`
                : `Edit AI Recommendation (${ticket.ticketId})`}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {isApproveConfirm ? (
            <div className="rounded-lg bg-indigo-50 border border-indigo-200 p-4 space-y-2">
              <p className="text-sm font-semibold text-indigo-950">
                This action requires human approval. Please verify all details before proceeding.
              </p>
              <p className="text-xs text-indigo-800">
                Requested Refund: <strong>₹{Number(ticket.requestedRefundAmount).toLocaleString()}</strong> •
                AI Recommendation: <strong>{rec}</strong> ({conf}% confidence)
              </p>
            </div>
          ) : (
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Original AI Recommendation: </span>
              {rec} ({conf}% confidence)
            </div>
          )}

          {!isApproveConfirm && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Corrected Final Decision <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={finalDecision}
                onChange={(e) => setFinalDecision(e.target.value)}
                placeholder="e.g., Issue partial refund of ₹1,000 or Request invoice first"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {isApproveConfirm ? 'Verification Note (Optional)' : 'Correction Reason'}{' '}
              {!isApproveConfirm && <span className="text-rose-500">*</span>}
            </label>
            <textarea
              rows={3}
              value={correctionReason}
              onChange={(e) => setCorrectionReason(e.target.value)}
              placeholder={
                isApproveConfirm
                  ? 'Optional note for the audit log...'
                  : 'Explain why the AI recommendation was rejected or modified...'
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {error && (
            <div className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-4 py-2 rounded-lg text-sm font-semibold text-white transition ${
                mode === 'reject'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              } disabled:opacity-60`}
            >
              {submitting
                ? 'Saving...'
                : isApproveConfirm
                ? 'Confirm & Approve'
                : 'Save Correction & Log'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
