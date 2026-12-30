import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Edit3,
  ShieldAlert,
  Sparkles,
  Cpu,
} from 'lucide-react';

export function DataSourceBadge({ sourceType }) {
  const isReal = sourceType === 'real';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
        isReal
          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
          : 'bg-slate-100 text-slate-600 border-slate-300'
      }`}
    >
      {isReal ? 'REAL' : 'DEMO'}
    </span>
  );
}

export function AnalysisModeBadge({ analysisMode }) {
  const isRealAI = analysisMode === 'real-ai';
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
        isRealAI
          ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
          : 'bg-purple-50 text-purple-700 border-purple-200'
      }`}
    >
      {isRealAI ? <Sparkles className="w-3 h-3" /> : <Cpu className="w-3 h-3" />}
      {isRealAI ? 'REAL AI ANALYSIS' : 'SIMULATED ANALYSIS'}
    </span>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    New: 'bg-slate-100 text-slate-700 border-slate-200',
    Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Pending Review': 'bg-amber-50 text-amber-700 border-amber-200',
    Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
    'Edited & Approved': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  };

  const icons = {
    New: <Clock className="w-3.5 h-3.5" />,
    Approved: <CheckCircle2 className="w-3.5 h-3.5" />,
    'Pending Review': <Clock className="w-3.5 h-3.5" />,
    Rejected: <XCircle className="w-3.5 h-3.5" />,
    'Edited & Approved': <Edit3 className="w-3.5 h-3.5" />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
        styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {icons[status]}
      {status}
    </span>
  );
}

export function RiskBadge({ risk }) {
  const styles = {
    Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Medium: 'bg-amber-50 text-amber-700 border-amber-200',
    High: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${
        styles[risk] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {risk === 'High' && <ShieldAlert className="w-3 h-3" />}
      {risk === 'Medium' && <AlertTriangle className="w-3 h-3" />}
      {risk} Risk
    </span>
  );
}

export function ConfidencePill({ score }) {
  if (score === null || score === undefined) {
    return <span className="text-xs text-slate-400">Not analysed</span>;
  }

  const color =
    score >= 85 ? 'bg-emerald-500' : score >= 65 ? 'bg-amber-500' : 'bg-rose-500';

  const textColor =
    score >= 85
      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
      : score >= 65
      ? 'text-amber-700 bg-amber-50 border-amber-200'
      : 'text-rose-700 bg-rose-50 border-rose-200';

  return (
    <div className="inline-flex items-center gap-2">
      <span className={`px-2 py-0.5 rounded-md text-xs font-semibold border ${textColor}`}>
        {score}%
      </span>
      <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden hidden sm:block">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}
