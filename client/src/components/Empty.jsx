import { Link } from 'react-router-dom';

export default function Empty({ emoji = '🍽️', title, text, to, cta }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 flex h-28 w-28 items-center justify-center rounded-full bg-brand-light text-6xl dark:bg-navy-soft">{emoji}</div>
      <h3 className="text-xl font-bold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{text}</p>}
      {to && <Link to={to} className="btn-primary mt-5">{cta}</Link>}
    </div>
  );
}
