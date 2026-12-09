import { Link } from 'react-router-dom';
import { Bike, Clock } from 'lucide-react';
import SafeImage from './SafeImage';
import FavButton from './FavButton';
import { RatingBadge } from './Stars';
import { money } from '../utils/format';

export default function RestaurantCard({ r }) {
  const closed = r.isAvailable === false;
  return (
    <Link to={`/restaurants/${r._id}`} className="card group block overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[16/10] overflow-hidden">
        <SafeImage src={r.coverImage || r.logo} alt={r.name} className={`h-full w-full transition duration-500 group-hover:scale-105 ${closed ? 'grayscale' : ''}`} />
        {closed && <span className="badge absolute left-3 top-3 bg-slate-800 text-white">Closed now</span>}
        <FavButton type="restaurant" id={r._id} className="absolute right-3 top-3" />
        <SafeImage src={r.logo} alt="" className="absolute -bottom-0 left-3 h-12 w-12 translate-y-1/2 rounded-xl border-2 border-white bg-white shadow dark:border-navy" />
      </div>
      <div className="p-4 pt-8">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-bold">{r.name}</h3>
          <RatingBadge rating={r.rating} />
        </div>
        <p className="mt-1 line-clamp-1 text-xs text-slate-500">{(r.cuisine || []).join(' • ')}</p>
        <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1"><Clock size={13} /> {r.deliveryTime} min</span>
          <span className="inline-flex items-center gap-1"><Bike size={13} /> {r.deliveryCharge ? money(r.deliveryCharge) : 'Free'}</span>
          <span>Min {money(r.minOrder)}</span>
        </div>
      </div>
    </Link>
  );
}
