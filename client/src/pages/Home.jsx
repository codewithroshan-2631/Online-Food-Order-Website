import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BadgeCheck, Copy, Quote, ShieldCheck, Tag, Timer, Truck, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import FoodCard from '../components/FoodCard';
import RestaurantCard from '../components/RestaurantCard';
import SafeImage from '../components/SafeImage';
import { CardSkeleton } from '../components/Skeleton';
import { Newsletter } from '../components/Footer';
import { RatingBadge } from '../components/Stars';
import { useAuth } from '../context/AuthContext';
import { useLocationCity } from '../context/LocationContext';

const Section = ({ title, sub, to, children }) => (
  <section className="container-x mt-14">
    <div className="mb-6 flex items-end justify-between gap-4">
      <div><h2 className="section-title">{title}</h2>{sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}</div>
      {to && <Link to={to} className="text-sm font-semibold text-brand hover:underline">View all â†’</Link>}
    </div>
    {children}
  </section>
);

const Grid = ({ children }) => <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>;
const heroSlides = ['/images2.png', '/image3.png', '/image4.png', '/image.png1.avif'];

export default function Home() {
  const { user } = useAuth();
  const { city } = useLocationCity();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [cats, setCats] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    api.get('/home', { params: city ? { location: city } : {} }).then((r) => setData(r.data)).catch(() => setData({ error: true }));
    api.get('/categories').then((r) => setCats(r.data.data)).catch(() => {});
  }, [user, city]);

  const copy = (code) => { navigator.clipboard?.writeText(code); toast.success(`Coupon ${code} copied`); };

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-transparent">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          {heroSlides.map((src, index) => (
            <div
              key={src}
              className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
              style={{ backgroundImage: `url(${src})`, opacity: activeSlide === index ? 1 : 0 }}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-white/75 via-white/40 to-white/10 dark:from-navy-deep/75 dark:via-navy/40 dark:to-navy/10" />
        </div>
        <div className="container-x relative z-10 grid items-center gap-10 py-12 md:min-h-[720px] md:grid-cols-2 md:py-20">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <span className="badge bg-brand-light text-brand">ðŸ”¥ Free delivery on your first order with WELCOME50</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">Delicious Food Delivered To Your <span className="text-brand">Doorstep</span></h1>
            <p className="mt-4 max-w-lg text-lg text-slate-600 dark:text-slate-300">Order your favourite meals from the best restaurants near you.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => navigate('/menu')} className="btn-primary !px-7 !py-3">Search Food</button>
              <button onClick={() => navigate(city ? `/restaurants?city=${encodeURIComponent(city)}` : '/restaurants')} className="btn-outline !px-7 !py-3">Explore Restaurants</button>
            </div>
            <div className="mt-8 flex gap-8 text-sm">
              {[['Restaurants', data?.stats?.restaurants], ['Dishes', data?.stats?.foods], ['Happy customers', data?.stats?.customers]].map(([l, v]) => v != null && <div key={l}><p className="text-2xl font-extrabold text-navy dark:text-white">{v}+</p><p className="text-slate-500">{l}</p></div>)}
            </div>
          </motion.div>
          <div className="flex items-center justify-center gap-2 md:justify-end" aria-label={`Food slideshow, image ${activeSlide + 1} of ${heroSlides.length}`}>
            {heroSlides.map((src, index) => (
              <span key={src} className={`h-2.5 rounded-full transition-all ${activeSlide === index ? 'w-8 bg-brand' : 'w-2.5 bg-slate-400/70'}`} />
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <Section title="Popular Food Categories" sub="What are you craving today?">
        <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-4 md:overflow-visible lg:grid-cols-8">
          {cats.map((c) => (
            <Link key={c._id} to={`/menu?category=${c.slug}`} className="group w-28 shrink-0 text-center md:w-auto">
              <SafeImage src={c.image} alt={c.name} className="mx-auto h-24 w-24 rounded-full border-4 border-white shadow-lg transition group-hover:scale-110 group-hover:border-brand dark:border-navy" />
              <p className="mt-2 text-sm font-semibold group-hover:text-brand">{c.name}</p>
            </Link>
          ))}
        </div>
      </Section>

      {!data ? <Section title="Loadingâ€¦"><CardSkeleton count={4} /></Section> : data.error ? (
        <div className="container-x py-20 text-center text-slate-500">Could not load the menu. Is the server running?</div>
      ) : (
        <>
          <Section title="Top Restaurants" to="/restaurants"><Grid>{data.topRestaurants.slice(0, 4).map((r) => <RestaurantCard key={r._id} r={r} />)}</Grid></Section>
          <Section title="Best Selling Foods" sub="Most loved by our customers" to="/menu?sort=popular"><Grid>{data.bestSellers.slice(0, 4).map((f) => <FoodCard key={f._id} food={f} />)}</Grid></Section>
          <Section title="Recommended For You" to="/menu?sort=rating"><Grid>{data.recommended.slice(0, 4).map((f) => <FoodCard key={f._id} food={f} />)}</Grid></Section>

          {data.offers.length > 0 && (
            <Section title="Today's Special Offers" to="/offers">
              <div className="grid gap-4 md:grid-cols-3">
                {data.offers.slice(0, 3).map((o) => (
                  <div key={o._id} className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand to-orange-400 p-6 text-white shadow-lg">
                    <Tag className="absolute -right-3 -top-3 h-24 w-24 rotate-12 opacity-20" />
                    <p className="text-sm font-semibold opacity-90">{o.title}</p>
                    <p className="mt-1 text-3xl font-extrabold">{o.type === 'percent' ? `${o.value}% OFF` : `â‚¹${o.value} OFF`}</p>
                    <p className="mt-1 text-sm opacity-90">{o.description}</p>
                    <button onClick={() => copy(o.code)} className="mt-4 inline-flex items-center gap-2 rounded-lg border-2 border-dashed border-white/70 px-3 py-1.5 text-sm font-bold tracking-widest"><Copy size={14} /> {o.code}</button>
                  </div>
                ))}
              </div>
            </Section>
          )}

          <Section title="Trending Dishes" to="/menu?sort=popular"><Grid>{data.trending.slice(0, 4).map((f) => <FoodCard key={f._id} food={f} />)}</Grid></Section>
          <Section title="New Arrivals" to="/menu?sort=newest"><Grid>{data.newArrivals.slice(0, 4).map((f) => <FoodCard key={f._id} food={f} />)}</Grid></Section>

          {data.reviews.length > 0 && (
            <Section title="Customer Reviews" sub="Real reviews from verified orders">
              <div className="grid gap-4 md:grid-cols-3">
                {data.reviews.slice(0, 3).map((r) => (
                  <article key={r._id} className="group relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-navy">
                    <div className="mb-5 flex items-center justify-between">
                      <RatingBadge rating={r.rating} />
                      <Quote size={28} className="text-brand/20 transition group-hover:text-brand/50" aria-hidden="true" />
                    </div>
                    <p className="min-h-14 text-base leading-relaxed text-slate-700 dark:text-slate-200">&ldquo;{r.comment}&rdquo;</p>
                    <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-light font-bold text-brand dark:bg-navy-soft">{r.user?.name?.charAt(0)?.toUpperCase() || 'C'}</div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{r.user?.name || 'Customer'}</p>
                        <p className="flex items-center gap-1 truncate text-xs text-slate-500"><BadgeCheck size={13} className="shrink-0 text-green-600" /> Verified order{r.restaurant?.name ? ` - ${r.restaurant.name}` : ''}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </Section>
          )}
        </>
      )}

      <section className="mt-16 bg-gradient-to-br from-orange-50/80 via-white to-amber-50/60 py-12 dark:from-navy-deep/70 dark:via-navy dark:to-navy-soft/60 md:py-16">
        <div className="container-x">
          <div className="mb-7 text-center">
            <span className="badge bg-brand-light text-brand">The FoodieHub difference</span>
            <h2 className="section-title mt-3">Why Choose FoodieHub</h2>
            <p className="mt-2 text-slate-500 dark:text-slate-400">A better meal experience, from the first tap to the last bite.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[[Truck, 'Fast Delivery', 'Hot food at your door, with live order tracking.'], [Wallet, 'Cash on Delivery', 'Pay in cash when your food arrives. No online payment needed.'], [ShieldCheck, 'Quality Restaurants', 'Handpicked, rated and reviewed by real customers.'], [Timer, 'Real-time Updates', 'Know exactly when your order is confirmed, cooked and on its way.']].map(([Icon, t, d]) => (
              <article key={t} className="group rounded-3xl border border-white bg-white/90 p-7 text-center shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand/20 hover:shadow-xl dark:border-slate-800 dark:bg-navy/90">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-light text-brand transition duration-300 group-hover:scale-110 group-hover:bg-brand group-hover:text-white dark:bg-navy-soft"><Icon size={27} strokeWidth={1.8} /></div>
                <h3 className="text-lg font-bold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x mt-14">
        <div className="flex flex-col items-center gap-4 rounded-3xl bg-navy p-8 text-center text-white md:p-12">
          <h2 className="text-2xl font-bold !text-white md:text-3xl">Get exclusive offers in your inbox</h2>
          <p className="text-slate-300">Subscribe to our newsletter for discounts and new restaurant launches.</p>
          <Newsletter />
        </div>
      </section>
    </>
  );
}
