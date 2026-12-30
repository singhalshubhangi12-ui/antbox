import { Info, TrendingUp, Users, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function TrustMetricsPage() {
  const { trustMetrics } = useApp();
  const { northStar, activation, retention, guardrails, weeklyTrend, confidenceDistribution } =
    trustMetrics;

  return (
    <div className="space-y-6">
      {/* Simulated Data Banner */}
      <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-900">
          <strong>Simulated Prototype Data:</strong> All trust, activation, retention, and guardrail
          metrics below are simulated demo figures for product demonstration.
        </p>
      </div>

      {/* North Star + Activation + Retention */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-indigo-200 shadow-sm p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              North Star Metric
            </span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-3xl font-bold text-slate-900">{northStar.value}%</div>
          <div className="text-xs font-semibold text-slate-800">{northStar.label}</div>
          <p className="text-xs text-slate-500 leading-relaxed">{northStar.description}</p>
          <div className="pt-1 text-[11px] font-semibold text-emerald-700">{northStar.delta}</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-600">
              Activation Metric
            </span>
            <ShieldCheck className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-3xl font-bold text-slate-900">{activation.value}%</div>
          <div className="text-xs font-semibold text-slate-800">{activation.label}</div>
          <p className="text-xs text-slate-500 leading-relaxed">{activation.description}</p>
          <div className="pt-1 text-[11px] font-semibold text-emerald-700">{activation.delta}</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Retention Metric
            </span>
            <Users className="w-4 h-4 text-slate-600" />
          </div>
          <div className="text-3xl font-bold text-slate-900">{retention.value}%</div>
          <div className="text-xs font-semibold text-slate-800">{retention.label}</div>
          <p className="text-xs text-slate-500 leading-relaxed">{retention.description}</p>
          <div className="pt-1 text-[11px] font-semibold text-emerald-700">{retention.delta}</div>
        </div>
      </div>

      {/* AI Guardrail Metrics */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">AI Guardrail Metrics</h3>
            <p className="text-xs text-slate-500">
              Safety thresholds ensuring AI mistakes are caught before reaching customers
            </p>
          </div>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            Simulated Demo
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div className="text-xs font-medium text-slate-500">Human Override Rate</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {guardrails.humanOverrideRate}%
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Healthy oversight band (15%–30%) showing active human verification
            </p>
          </div>

          <div className="rounded-xl bg-rose-50 border border-rose-200 p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-rose-800">
              <AlertTriangle className="w-3.5 h-3.5" />
              Silent Error Rate
            </div>
            <div className="text-2xl font-bold text-rose-950 mt-1">
              {guardrails.silentErrorRate}%
            </div>
            <p className="text-[11px] text-rose-700 mt-1">
              Errors missed during review (target: &lt; 2.0%)
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
            <div className="text-xs font-medium text-emerald-800">
              High-Stakes Auto-Exec Blocked
            </div>
            <div className="text-2xl font-bold text-emerald-950 mt-1">
              {guardrails.highStakesBlockedAutoExec}%
            </div>
            <p className="text-[11px] text-emerald-700 mt-1">
              All refunds &gt; ₹1,000 require explicit human sign-off
            </p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Trust Trend */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              4-Week Trust & Override Trend (Simulated)
            </h3>
            <p className="text-xs text-slate-500">
              First-pass verified resolution rises as human feedback tunes policy prompts
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {weeklyTrend.map((w) => (
              <div key={w.week} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{w.week}</span>
                  <span className="text-slate-500">
                    Trust: <strong className="text-indigo-700">{w.firstPassTrust}%</strong> •
                    Override: <strong className="text-purple-700">{w.overrideRate}%</strong>
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-indigo-600 rounded-l-full"
                    style={{ width: `${w.firstPassTrust}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Confidence Calibration */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Confidence Calibration Breakdown (Simulated)
            </h3>
            <p className="text-xs text-slate-500">
              Ticket volume and human-verified accuracy by AI confidence bucket
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {confidenceDistribution.map((b) => (
              <div key={b.bucket} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{b.bucket}</span>
                  <span className="text-slate-500">
                    {b.count} tickets •{' '}
                    <strong className="text-slate-900">{b.accuracy}% verified</strong>
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      b.accuracy >= 85
                        ? 'bg-emerald-500'
                        : b.accuracy >= 60
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${b.accuracy}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
