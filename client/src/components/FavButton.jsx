import { Heart } from 'lucide-react';
import { useFavourites } from '../context/FavouriteContext';

export default function FavButton({ type, id, className = '' }) {
  const { foods, restaurants, toggle } = useFavourites();
  const active = (type === 'food' ? foods : restaurants).has(id);
  return (
    <button
      aria-label={active ? 'Remove from favourites' : 'Add to favourites'}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(type, id); }}
      className={`rounded-full bg-white/90 p-2 shadow transition hover:scale-110 dark:bg-navy/90 ${className}`}
    >
      <Heart size={18} className={active ? 'text-red-500' : 'text-slate-500'} fill={active ? 'currentColor' : 'none'} />
    </button>
  );
}
