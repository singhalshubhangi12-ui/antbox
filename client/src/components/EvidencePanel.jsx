import { FileText, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import { AnalysisModeBadge } from './StatusBadge';

export function EvidencePanel({ ticket }) {
  const analysis = ticket?.analysis;
  if (!ticket || !analysis) return null;

  const missingInfo = analysis.missingInformation || [];
  const conflictingSources = analysis.conflictingSources || [];
  const isLowConfidence = analysis.confidenceScore < 65 || missingInfo.length > 0;
  const hasConflict = conflictingSources.length > 0;
  const isHighStakes = Number(ticket.requestedRefundAmount) > 1000;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Evidence & Explainability</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {ticket.sourceType === 'demo'
              ? 'Demo reference policy & sample order data'
              : 'Based strictly on submitted ticket & policy text'}
          </p>
        </div>
        <AnalysisModeBadge analysisMode={analysis.analysisMode} />
      </div>

      {/* Conflicting Sources */}
      {hasConflict && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-rose-900">
                Conflicting information detected. Please review both sources before making a decision.
              </p>
              <p className="text-xs text-rose-700 mt-0.5">
                Automatic approval is blocked until a Team Lead resolves the policy discrepancy.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {conflictingSources.map((cp, idx) => (
              <div key={idx} className="bg-white rounded-lg border border-rose-200 p-3">
                <div className="text-xs font-semibold text-slate-900">{cp.version}</div>
                <div className="text-[11px] text-slate-500">{cp.documentName}</div>
                <div className="mt-1.5 inline-block px-2 py-0.5 rounded bg-rose-100 text-rose-800 text-[11px] font-medium">
                  {cp.window}
                </div>
                <p className="text-xs text-slate-600 mt-1.5">{cp.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Low Confidence / Missing Information */}
      {isLowConfidence && !hasConflict && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 space-y-2">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-amber-900">
                Some information is unclear. Please verify the details before proceeding.
              </p>
              {missingInfo.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {missingInfo.map((item, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[11px] font-medium border border-amber-200"
                    >
                      Missing: {item}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* High-Stakes Irreversible Action */}
      {isHighStakes && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
          <p className="text-xs font-medium text-indigo-900">
            This action requires human approval. Please verify all details before proceeding. (Refund ₹
            {Number(ticket.requestedRefundAmount).toLocaleString()} exceeds ₹1,000 threshold)
          </p>
        </div>
      )}

      {/* Key Evidence Extracted from Complaint */}
      {Array.isArray(analysis.keyEvidence) && analysis.keyEvidence.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
          <div className="text-xs font-semibold text-slate-800">
            Key Evidence Extracted from Complaint
          </div>
          <ul className="list-disc list-inside space-y-1 text-xs text-slate-600">
            {analysis.keyEvidence.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Evidence Cards */}
      <div className="space-y-2.5">
        {(analysis.evidence || []).length === 0 ? (
          <div className="text-xs text-slate-500 bg-slate-50 rounded-lg border border-slate-200 p-3">
            No verifiable policy or order evidence was provided in this ticket.
          </div>
        ) : (
          analysis.evidence.map((ev, index) => {
            const isVerified = ev.verificationStatus === 'Verified';
            const isConflict = ev.verificationStatus === 'Conflict Detected';
            return (
              <div
                key={index}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="text-xs font-semibold text-slate-900">{ev.sourceDocument}</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      isVerified
                        ? 'bg-emerald-100 text-emerald-800'
                        : isConflict
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {isVerified ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <AlertTriangle className="w-3 h-3" />
                    )}
                    {ev.verificationStatus}
                  </span>
                </div>
                <div className="text-[11px] font-medium text-indigo-700">{ev.policySection}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{ev.explanation}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
