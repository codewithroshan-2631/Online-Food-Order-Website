import { Check } from 'lucide-react';
import { FLOW, STATUS_LABEL, fmtTime } from '../utils/format';

export default function StatusTimeline({ order }) {
  const hist = Object.fromEntries((order.statusHistory || []).map((h) => [h.status, h.at]));
  const failed = ['cancelled', 'rejected'].includes(order.status);
  const idx = FLOW.indexOf(order.status);
  const steps = failed ? [...FLOW.slice(0, Math.max(1, (order.statusHistory || []).length - 1)), order.status] : FLOW;
  return (
    <ol className="relative space-y-5">
      {steps.map((s, i) => {
        const done = failed ? s !== order.status : i <= idx;
        const current = !failed && i === idx && order.status !== 'delivered';
        const bad = failed && s === order.status;
        return (
          <li key={s} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs ${bad ? 'border-red-500 bg-red-500 text-white' : done ? 'border-green-500 bg-green-500 text-white' : 'border-slate-300 text-slate-400 dark:border-slate-600'} ${current ? 'ring-4 ring-green-500/30' : ''}`}>
                {bad ? '✕' : done ? <Check size={16} /> : i + 1}
              </span>
              {i < steps.length - 1 && <span className={`mt-1 h-full min-h-[1.25rem] w-0.5 ${done && !bad ? 'bg-green-500' : 'bg-slate-200 dark:bg-slate-700'}`} />}
            </div>
            <div className="pb-1">
              <p className={`text-sm font-semibold ${done || bad ? '' : 'text-slate-400'}`}>{STATUS_LABEL[s]}</p>
              {hist[s] && <p className="text-xs text-slate-500">{fmtTime(hist[s])}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
