import { Link } from 'react-router-dom';
import { Clock, Minus, Plus } from 'lucide-react';
import SafeImage from './SafeImage';
import FavButton from './FavButton';
import { RatingBadge } from './Stars';
import { useCart } from '../context/CartContext';
import { money } from '../utils/format';

export const VegMark = ({ veg }) => (
  <span title={veg ? 'Vegetarian' : 'Non-vegetarian'} className={`inline-flex h-4 w-4 items-center justify-center rounded-sm border-2 ${veg ? 'border-green-600' : 'border-red-600'}`}>
    <span className={`h-2 w-2 rounded-full ${veg ? 'bg-green-600' : 'bg-red-600'}`} />
  </span>
);

export function QtyControl({ food }) {
  const { qtyOf, add, setQty } = useCart();
  const q = qtyOf(food._id);
  if (!food.isAvailable) return <button disabled className="btn-outline btn-sm w-full">Unavailable</button>;
  if (!q) return <button onClick={() => add(food)} className="btn-primary btn-sm w-full">Add to Cart</button>;
  return (
    <div className="flex w-full items-center justify-between rounded-xl border border-brand bg-brand-light/50 dark:bg-navy-soft">
      <button aria-label="Decrease" className="p-2 text-brand" onClick={() => setQty(food._id, q - 1)}><Minus size={16} /></button>
      <span className="text-sm font-bold">{q}</span>
      <button aria-label="Increase" className="p-2 text-brand" onClick={() => setQty(food._id, q + 1)}><Plus size={16} /></button>
    </div>
  );
}

export default function FoodCard({ food, showRestaurant = true }) {
  return (
    <div className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/food/${food._id}`} className="relative block aspect-[4/3] overflow-hidden">
        <SafeImage src={food.image} alt={food.name} className="h-full w-full rounded-t-2xl transition duration-500 group-hover:scale-105" />
        {food.isBestseller && <span className="badge absolute left-3 top-3 bg-amber-400 text-navy">⭐ Bestseller</span>}
        {food.discountPercent > 0 && <span className="badge absolute bottom-3 left-3 bg-brand text-white">{food.discountPercent}% OFF</span>}
        <FavButton type="food" id={food._id} className="absolute right-3 top-3" />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start gap-2">
          <span className="mt-1"><VegMark veg={food.isVeg} /></span>
          <Link to={`/food/${food._id}`} className="line-clamp-1 font-semibold hover:text-brand">{food.name}</Link>
        </div>
        {showRestaurant && food.restaurant?.name && <Link to={`/restaurants/${food.restaurant._id}`} className="text-xs text-slate-500 hover:text-brand">{food.restaurant.name}</Link>}
        <p className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{food.description}</p>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <RatingBadge rating={food.rating} />
          <span className="inline-flex items-center gap-1"><Clock size={12} /> {food.prepTime} min</span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <span className="text-lg font-bold text-navy dark:text-white">{money(food.discountPrice ?? food.price)}</span>
            {food.discountPrice != null && <span className="ml-2 text-xs text-slate-400 line-through">{money(food.price)}</span>}
          </div>
        </div>
        <QtyControl food={food} />
      </div>
    </div>
  );
}
