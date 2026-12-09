import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock } from 'lucide-react';
import api from '../services/api';
import SafeImage from '../components/SafeImage';
import FavButton from '../components/FavButton';
import FoodCard, { QtyControl, VegMark } from '../components/FoodCard';
import { RatingBadge } from '../components/Stars';
import { PageLoader } from '../components/Skeleton';
import Empty from '../components/Empty';
import { fmtDate, money } from '../utils/format';

export default function FoodDetail() {
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => { setD(null); api.get(`/foods/${id}`).then((r) => setD(r.data)).catch(() => setErr(true)); }, [id]);
  if (err) return <Empty emoji="😕" title="Dish not found" to="/menu" cta="Back to menu" />;
  if (!d) return <PageLoader />;
  const { food, reviews, related } = d;
  return (
    <div className="container-x py-8">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative"><SafeImage src={food.image} alt={food.name} className="aspect-[4/3] w-full rounded-3xl shadow-xl" /><FavButton type="food" id={food._id} className="absolute right-4 top-4" /></div>
        <div>
          <div className="flex items-center gap-2"><VegMark veg={food.isVeg} />{food.isBestseller && <span className="badge bg-amber-400 text-navy">⭐ Bestseller</span>}</div>
          <h1 className="mt-2 text-3xl font-extrabold">{food.name}</h1>
          <Link to={`/restaurants/${food.restaurant._id}`} className="text-sm text-brand hover:underline">{food.restaurant.name}</Link>
          <div className="mt-3 flex items-center gap-3 text-sm text-slate-500"><RatingBadge rating={food.rating} count={food.ratingCount} /><span className="inline-flex items-center gap-1"><Clock size={14} /> {food.prepTime} min prep</span><span>{food.category?.name}</span></div>
          <p className="mt-4 text-slate-600 dark:text-slate-300">{food.description}</p>
          <div className="mt-5 flex items-end gap-3"><span className="text-3xl font-extrabold">{money(food.finalPrice)}</span>{food.discountPrice != null && <><span className="text-slate-400 line-through">{money(food.price)}</span><span className="badge bg-brand text-white">{food.discountPercent}% OFF</span></>}</div>
          <div className="mt-6 max-w-xs"><QtyControl food={food} /></div>
          {!food.restaurant.isAvailable && <p className="mt-3 text-sm text-red-500">The restaurant is currently closed, so orders can't be placed right now.</p>}
        </div>
      </div>
      <h2 className="section-title mt-12">Reviews</h2>
      {!reviews.length ? <p className="mt-3 text-sm text-slate-500">No reviews for this dish yet.</p> : <div className="mt-4 grid gap-4 md:grid-cols-2">{reviews.map((r) => <div key={r._id} className="card p-4"><div className="flex justify-between"><b className="text-sm">{r.user?.name}</b><RatingBadge rating={r.rating} /></div><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{r.comment}</p><p className="mt-2 text-xs text-slate-400">{fmtDate(r.createdAt)}</p></div>)}</div>}
      {related.length > 0 && <><h2 className="section-title mt-12">You may also like</h2><div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((f) => <FoodCard key={f._id} food={f} />)}</div></>}
    </div>
  );
}
