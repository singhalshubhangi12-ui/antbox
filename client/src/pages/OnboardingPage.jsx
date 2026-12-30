import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  FileText,
  Users,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ConfidencePill, RiskBadge } from '../components/StatusBadge';

const TEAM_PRESETS = [
  'Refunds & Escalations Team',
  'VIP Customer Care',
  'Billing & Subscriptions Ops',
  'Trust & Safety Support',
];

export function OnboardingPage() {
  const { user, completeOnboarding } = useApp();
  const navigate = useNavigate();

  const [teamName, setTeamName] = useState(user?.teamName || 'Refunds & Escalations Team');
  const [analyzing, setAnalyzing] = useState(false);
  const [sampleResult, setSampleResult] = useState(null);

  const handleGenerateFirstRecommendation = () => {
    setAnalyzing(true);
    setTimeout(() => {
      setSampleResult({
        ticketId: 'TKT-SAMPLE-01',
        recommendation: 'Approve ₹500 refund',
        confidence: 96,
        risk: 'Low',
        policy: 'Standard 14-Day Refund Policy (Demo) — Section 2.1',
        explanation:
          'Order #ORD-8821 was placed 3 days ago, within the 14-day window. Amount (₹500) is below the ₹1,000 high-stakes threshold.',
      });
      setAnalyzing(false);
    }, 650);
  };

  const handleFinish = () => {
    completeOnboarding(teamName.trim() || 'Refunds & Escalations Team');
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                2-Minute Setup
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                Welcome to TrustFlow AI, {user?.name || 'Team Lead'}
              </h1>
            </div>
          </div>

          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            TrustFlow AI is built on one core rule: <strong>AI recommends, humans decide.</strong>{' '}
            Every ticket analysis includes a confidence score, cited policy evidence, risk flags, and
            a permanent audit trail so your team never has to blindly trust AI.
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <div className="text-xs font-semibold text-slate-900">1. Evidence-Backed</div>
              <p className="text-xs text-slate-500 mt-1">
                Every recommendation cites the exact policy section used.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <div className="text-xs font-semibold text-slate-900">2. Safe Failure Handling</div>
              <p className="text-xs text-slate-500 mt-1">
                Low confidence, missing data, or policy conflicts block auto-approval.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <div className="text-xs font-semibold text-slate-900">3. Full Audit Trail</div>
              <p className="text-xs text-slate-500 mt-1">
                Every approval, rejection, and edit is logged with your reason.
              </p>
            </div>
          </div>
        </div>

        {/* Step 1: Team Name */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Select or enter your support team name
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {TEAM_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setTeamName(preset)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  teamName === preset
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="Or type a custom team name..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Step 2: Sample Ticket & First AI Recommendation */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">
                Try your first AI-assisted ticket review
              </h2>
            </div>
            <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
              Sample Ticket
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-slate-800">Customer: Aarav Mehta</span>
              <span>Requested Refund: ₹500</span>
            </div>
            <p className="text-sm text-slate-700">
              "I was charged ₹500 for Order #ORD-8821 placed 3 days ago, and an accessory was
              missing from the box. Please issue a ₹500 refund."
            </p>
          </div>

          {!sampleResult ? (
            <button
              type="button"
              onClick={handleGenerateFirstRecommendation}
              disabled={analyzing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition disabled:opacity-60"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analysing with AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate First Recommendation
                </>
              )}
            </button>
          ) : (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm font-semibold text-slate-900">
                    AI Recommendation: {sampleResult.recommendation}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <ConfidencePill score={sampleResult.confidence} />
                  <RiskBadge risk={sampleResult.risk} />
                </div>
              </div>
              <p className="text-xs text-slate-700">{sampleResult.explanation}</p>
              <div className="text-[11px] font-medium text-indigo-700">
                Evidence: {sampleResult.policy}
              </div>
            </div>
          )}

          <div className="pt-2 flex items-center justify-between border-t border-slate-100">
            <button
              type="button"
              onClick={handleFinish}
              className="text-xs font-medium text-slate-500 hover:text-slate-700"
            >
              Skip sample & go to Dashboard
            </button>
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"
            >
              {sampleResult ? 'Approve & Enter Dashboard' : 'Enter Dashboard'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
