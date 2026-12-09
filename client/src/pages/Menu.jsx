import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import FoodCard from '../components/FoodCard';
import { CardSkeleton } from '../components/Skeleton';
import Empty from '../components/Empty';
import Pagination from '../components/Pagination';
import SafeImage from '../components/SafeImage';
import { isIndianState, useLocationCity } from '../context/LocationContext';
import { stateSpecialties } from '../data/stateSpecialties';

export default function Menu() {
  const [params, setParams] = useSearchParams();
  const { city } = useLocationCity();
  const [cats, setCats] = useState([]);
  const [res, setRes] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const categoryScroller = useRef(null);
  const g = (k, d = '') => params.get(k) || d;
  const [searchText, setSearchText] = useState(g('search'));
  const selectedLocation = city || g('state') || g('city');
  const cityState = { Mumbai: 'Maharashtra', Kolkata: 'West Bengal', Chennai: 'Tamil Nadu' }[selectedLocation];
  const specialty = stateSpecialties[selectedLocation] || stateSpecialties[cityState];

  useEffect(() => { api.get('/categories').then((r) => setCats(r.data.data)).catch(() => {}); }, []);
  useEffect(() => { setSearchText(g('search')); }, [params.get('search')]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setRes(null);
    const q = Object.fromEntries([...params.entries()].filter(([, v]) => v));
    delete q.city;
    delete q.state;
    if (selectedLocation) q[isIndianState(selectedLocation) ? 'state' : 'city'] = selectedLocation;
    api.get('/foods', { params: q }).then((r) => setRes(r.data)).catch(() => setRes({ foods: [], total: 0, pages: 0, page: 1 }));
  }, [params, city]);

  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); if (k !== 'page') p.delete('page'); setParams(p, { replace: true }); };
  const clear = () => setParams({}, { replace: true });
  const activeCat = cats.find((c) => c.slug === g('category'));

  const Filters = (
    <div className="space-y-4">
      <div><label className="label">Type</label><div className="flex gap-2">{[['', 'All'], ['true', '🟢 Veg'], ['false', '🔴 Non-veg']].map(([v, l]) => <button key={l} onClick={() => set('veg', v)} className={`flex-1 rounded-lg border px-2 py-1.5 text-xs font-semibold ${g('veg') === v ? 'border-brand bg-brand text-white' : 'border-slate-300 dark:border-slate-600'}`}>{l}</button>)}</div></div>
      <div><label className="label">Price range (₹)</label><div className="flex gap-2"><input type="number" min="0" className="input" placeholder="Min" defaultValue={g('minPrice')} onBlur={(e) => set('minPrice', e.target.value)} /><input type="number" min="0" className="input" placeholder="Max" defaultValue={g('maxPrice')} onBlur={(e) => set('maxPrice', e.target.value)} /></div></div>
      <div><label className="label">Rating</label><select className="input" value={g('rating')} onChange={(e) => set('rating', e.target.value)}><option value="">Any</option><option value="4.5">4.5+</option><option value="4">4.0+</option><option value="3.5">3.5+</option></select></div>
      <div><label className="label">Delivery time</label><select className="input" value={g('maxTime')} onChange={(e) => set('maxTime', e.target.value)}><option value="">Any</option><option value="25">Under 25 min</option><option value="30">Under 30 min</option><option value="40">Under 40 min</option></select></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand" checked={g('discount') === 'true'} onChange={(e) => set('discount', e.target.checked ? 'true' : '')} /> Only discounted items</label>
      <button onClick={clear} className="btn-outline w-full btn-sm">Clear all filters</button>
    </div>
  );

  return (
    <div className="container-x py-8">
      <h1 className="section-title">{activeCat ? activeCat.name : g('search') ? 'Search results' : 'Explore the Menu'}{selectedLocation && <span className="text-brand"> in {selectedLocation}</span>}</h1>
      {g('search') && <p className="mt-2 text-sm text-slate-500">Showing results for <strong className="text-navy dark:text-white">{g('search')}</strong></p>}
      {specialty && (
        <section className="mt-5 grid overflow-hidden rounded-3xl border border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50 dark:border-slate-800 dark:from-navy dark:to-navy-soft sm:grid-cols-[1fr_240px]">
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Regional favourite</span>
            <h2 className="mt-2 text-2xl font-extrabold">{specialty.dish}</h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-300">A well-known food from {cityState || selectedLocation}. Find orderable dishes from restaurants registered in this location below.</p>
          </div>
          <img src={specialty.image} alt={specialty.dish} className="h-44 w-full object-cover sm:h-full sm:min-h-48" loading="lazy" />
        </section>
      )}

      <div className="mt-5 flex items-center gap-2">
        <button type="button" onClick={() => categoryScroller.current?.scrollBy({ left: -240, behavior: 'smooth' })} aria-label="Scroll categories left" className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm hover:border-brand hover:text-brand dark:border-slate-700 dark:bg-navy sm:flex"><ChevronLeft size={18} /></button>
        <div ref={categoryScroller} className="no-scrollbar flex min-w-0 flex-1 gap-3 overflow-x-auto pb-2">
          <button onClick={() => set('category', '')} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${!g('category') ? 'bg-brand text-white' : 'bg-slate-100 dark:bg-navy'}`}>All</button>
          {cats.map((c) => (
            <button key={c._id} onClick={() => set('category', c.slug)} className={`flex shrink-0 items-center gap-2 rounded-full py-1 pl-1 pr-4 text-sm font-semibold ${g('category') === c.slug ? 'bg-brand text-white' : 'bg-slate-100 dark:bg-navy'}`}>
              <SafeImage src={c.image} className="h-8 w-8 rounded-full" /> {c.name}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => categoryScroller.current?.scrollBy({ left: 240, behavior: 'smooth' })} aria-label="Scroll categories right" className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm hover:border-brand hover:text-brand dark:border-slate-700 dark:bg-navy sm:flex"><ChevronRight size={18} /></button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <form className="min-w-[220px] flex-1" onSubmit={(e) => { e.preventDefault(); set('search', searchText.trim()); }}>
          <div className="relative">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand" />
            <input className="input !rounded-full !py-3 pl-11 pr-14 shadow-sm" placeholder="Search food, restaurant, cuisine or category" value={searchText} onChange={(e) => setSearchText(e.target.value)} aria-label="Search food, restaurant, cuisine or category" />
            <button type="submit" aria-label="Search menu" className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white shadow-md transition hover:scale-105 hover:bg-brand-dark"><Search size={17} strokeWidth={2.5} /></button>
          </div>
        </form>
        <select className="input !w-auto" value={g('sort', 'popular')} onChange={(e) => set('sort', e.target.value)} aria-label="Sort by">
          <option value="popular">Most popular</option><option value="rating">Highest rated</option><option value="price_asc">Price: Low to High</option><option value="price_desc">Price: High to Low</option><option value="newest">Newest</option>
        </select>
        <button className="btn-outline lg:hidden" onClick={() => setShowFilters(!showFilters)}><SlidersHorizontal size={16} /> Filters</button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[250px_1fr]">
        <aside className={`${showFilters ? 'block' : 'hidden'} card h-fit p-5 lg:block`}>{Filters}</aside>
        <div>
          {!res ? <CardSkeleton count={6} /> : !res.foods.length ? <Empty emoji="🔍" title={selectedLocation ? `No registered dishes in ${selectedLocation} yet` : 'No dishes found'} text={selectedLocation ? `There are no restaurants with a registered menu in ${selectedLocation} yet. The regional favourite above is for discovery; orderable dishes appear here when local restaurants register.` : 'Try a different search or clear some filters.'} /> : (
            <>
              <p className="mb-3 text-sm text-slate-500">{res.total} dishes found</p>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{res.foods.map((f) => <FoodCard key={f._id} food={f} />)}</div>
              <Pagination page={res.page} pages={res.pages} onChange={(p) => set('page', String(p))} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
