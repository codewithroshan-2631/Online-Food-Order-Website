import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bike, Clock, MapPin, Tag } from 'lucide-react';
import api from '../services/api';
import FoodCard from '../components/FoodCard';
import SafeImage from '../components/SafeImage';
import FavButton from '../components/FavButton';
import { RatingBadge } from '../components/Stars';
import { PageLoader } from '../components/Skeleton';
import Empty from '../components/Empty';
import { fmtDate, money } from '../utils/format';

export default function RestaurantDetail() {
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [err, setErr] = useState(false);
  const [veg, setVeg] = useState(false);

  useEffect(() => {
    setD(null);
    api.get(`/restaurants/${id}`).then((r) => setD(r.data)).catch(() => setErr(true));
    api.get('/reviews', { params: { restaurant: id } }).then((r) => setReviews(r.data.data.filter((x) => !x.food))).catch(() => {});
  }, [id]);

  const sections = useMemo(() => {
    if (!d) return {};
    return d.foods.filter((f) => !veg || f.isVeg).reduce((acc, f) => { const k = f.menuSection || f.category?.name || 'Menu'; (acc[k] = acc[k] || []).push(f); return acc; }, {});
  }, [d, veg]);

  if (err) return <Empty emoji="😕" title="Restaurant not found" to="/restaurants" cta="Browse restaurants" />;
  if (!d) return <PageLoader />;
  const r = d.restaurant;
  const open = r.isAvailable;

  return (
    <div>
      <div className="relative h-52 sm:h-72"><SafeImage src={r.coverImage} alt={r.name} className="h-full w-full" /><div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" /></div>
      <div className="container-x -mt-16 relative">
        <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <SafeImage src={r.logo} alt="" className="h-20 w-20 rounded-2xl border" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-extrabold">{r.name}</h1><RatingBadge rating={r.rating} count={r.ratingCount} /><span className={`badge ${open ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{open ? 'Open now' : 'Closed'}</span></div>
            <p className="text-sm text-slate-500">{r.cuisine.join(' • ')}</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.description}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1"><Clock size={13} /> {r.deliveryTime} min</span>
              <span className="inline-flex items-center gap-1"><Bike size={13} /> Delivery {r.deliveryCharge ? money(r.deliveryCharge) : 'free'}</span>
              <span>Min order {money(r.minOrder)}</span>
              <span>Hours: {r.openTime} – {r.closeTime}</span>
              <span className="inline-flex items-center gap-1"><MapPin size={13} /> {r.address}{r.city && `, ${r.city}`}</span>
            </div>
          </div>
          <FavButton type="restaurant" id={r._id} className="self-start !border !border-slate-200" />
        </div>
        {!open && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300">This restaurant is not accepting orders right now. You can still browse the menu.</p>}

        {d.offers.length > 0 && (
          <div className="no-scrollbar mt-5 flex gap-3 overflow-x-auto">
            {d.offers.map((o) => <div key={o._id} className="flex shrink-0 items-center gap-2 rounded-xl border border-dashed border-brand bg-brand-light/50 px-4 py-2 text-sm dark:bg-navy-soft"><Tag size={16} className="text-brand" /><b>{o.code}</b> <span className="text-slate-500">{o.title}</span></div>)}
          </div>
        )}

        <div className="mt-8 flex items-center justify-between"><h2 className="section-title">Menu</h2><label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-green-600" checked={veg} onChange={(e) => setVeg(e.target.checked)} /> Veg only</label></div>
        {Object.entries(sections).map(([name, foods]) => (
          <section key={name} className="mt-6"><h3 className="mb-3 text-lg font-bold">{name} <span className="text-sm font-normal text-slate-500">({foods.length})</span></h3>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{foods.map((f) => <FoodCard key={f._id} food={{ ...f, restaurant: { _id: r._id, name: r.name } }} showRestaurant={false} />)}</div>
          </section>
        ))}
        {!Object.keys(sections).length && <Empty emoji="🥗" title="No dishes to show" />}

        <h2 className="section-title mt-12">Customer Reviews</h2>
        {!reviews.length ? <p className="mt-3 text-sm text-slate-500">No reviews yet. Order and be the first to review!</p> : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">{reviews.map((v) => (
            <div key={v._id} className="card p-4"><div className="flex items-center justify-between"><b className="text-sm">{v.user?.name}</b><RatingBadge rating={v.rating} /></div><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{v.comment}</p>
              {v.images?.length > 0 && <div className="mt-2 flex gap-2">{v.images.map((im) => <SafeImage key={im} src={im} className="h-16 w-16 rounded-lg" />)}</div>}<p className="mt-2 text-xs text-slate-400">{fmtDate(v.createdAt)}</p></div>
          ))}</div>
        )}
        <p className="mt-8 text-center"><Link to="/restaurants" className="text-sm font-semibold text-brand">← Back to all restaurants</Link></p>
      </div>
    </div>
  );
}
