import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import RestaurantCard from '../components/RestaurantCard';
import { CardSkeleton } from '../components/Skeleton';
import Empty from '../components/Empty';
import { isIndianState, useLocationCity } from '../context/LocationContext';

export default function Restaurants() {
  const [params, setParams] = useSearchParams();
  const { city: savedCity } = useLocationCity();
  const [list, setList] = useState(null);
  const [cuisines] = useState(['Pizza', 'Burger', 'Biryani', 'Chinese', 'South Indian', 'North Indian', 'Desserts', 'Healthy Food']);
  const selectedLocation = params.get('city') || params.get('state') || savedCity;
  const locationParam = params.get('state') ? 'state' : isIndianState(selectedLocation) ? 'state' : 'city';
  const f = { search: params.get('search') || '', cuisine: params.get('cuisine') || '', rating: params.get('rating') || '', maxTime: params.get('maxTime') || '', sort: params.get('sort') || 'popular', location: selectedLocation };

  useEffect(() => {
    setList(null);
    const { location, ...filters } = f;
    const q = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    if (location) q[locationParam] = location;
    api.get('/restaurants', { params: q }).then((r) => setList(r.data.data)).catch(() => setList([]));
  }, [params, savedCity]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p, { replace: true }); };

  return (
    <div className="container-x py-8">
      <h1 className="section-title">Restaurants {f.location && <span className="text-brand">in {f.location}</span>}</h1>
      <div className="card mt-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input className="input" placeholder="Search by restaurant name" value={f.search} onChange={(e) => set('search', e.target.value)} />
        <select className="input" value={f.cuisine} onChange={(e) => set('cuisine', e.target.value)}><option value="">All cuisines</option>{cuisines.map((c) => <option key={c}>{c}</option>)}</select>
        <select className="input" value={f.rating} onChange={(e) => set('rating', e.target.value)}><option value="">Any rating</option><option value="4.5">4.5+ ★</option><option value="4">4.0+ ★</option><option value="3.5">3.5+ ★</option></select>
        <select className="input" value={f.maxTime} onChange={(e) => set('maxTime', e.target.value)}><option value="">Any delivery time</option><option value="25">Under 25 min</option><option value="30">Under 30 min</option><option value="40">Under 40 min</option></select>
        <select className="input" value={f.sort} onChange={(e) => set('sort', e.target.value)}><option value="popular">Most popular</option><option value="rating">Highest rated</option><option value="time">Fastest delivery</option><option value="newest">Newest</option></select>
      </div>
      <div className="mt-6">
        {!list ? <CardSkeleton count={8} /> : !list.length ? <Empty emoji="🏪" title="No restaurants found" text="Try changing your filters or search." /> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{list.map((r) => <RestaurantCard key={r._id} r={r} />)}</div>
        )}
      </div>
    </div>
  );
}
