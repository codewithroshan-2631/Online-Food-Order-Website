import { Star } from 'lucide-react';

export function RatingBadge({ rating, count }) {
  if (!rating) return <span className="badge bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300">New</span>;
  return (
    <span className={`badge gap-1 text-white ${rating >= 4 ? 'bg-green-600' : rating >= 3 ? 'bg-amber-500' : 'bg-red-500'}`}>
      <Star size={11} fill="currentColor" /> {Number(rating).toFixed(1)}{count ? <span className="font-normal opacity-80">({count})</span> : null}
    </span>
  );
}

export function StarInput({ value, onChange }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} onClick={() => onChange(n)} aria-label={`${n} star`}>
          <Star size={26} className={n <= value ? 'text-amber-400' : 'text-slate-300'} fill={n <= value ? 'currentColor' : 'none'} />
        </button>
      ))}
    </div>
  );
}
