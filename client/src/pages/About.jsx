import { ArrowRight, Bike, CircleDollarSign, UtensilsCrossed, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const highlights = [
  { Icon: UtensilsCrossed, title: 'Our mission', text: 'Bring delicious, freshly prepared food from local kitchens to your doorstep quickly and reliably.', tone: 'bg-orange-100 text-brand dark:bg-brand/15' },
  { Icon: Bike, title: 'How we deliver', text: 'Restaurants prepare your meal, delivery partners pick it up, and you can follow your order live on the map.', tone: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300' },
  { Icon: CircleDollarSign, title: 'Simple payments', text: 'Pay in cash when your food arrives. No cards, no wallets, no hidden fees.', tone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' },
];

export default function About() {
  return (
    <main className="container-x max-w-6xl py-10 md:py-16">
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy via-navy to-[#263248] px-6 py-10 text-white shadow-2xl shadow-navy/15 sm:px-10 md:px-14 md:py-14">
        <div className="absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-brand/25 blur-3xl" />
        <div className="absolute -bottom-28 left-1/3 -z-10 h-64 w-64 rounded-full bg-orange-300/10 blur-3xl" />
        <div className="grid items-center gap-10 md:grid-cols-[1.2fr_0.8fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-orange-100"><Sparkles size={14} className="text-orange-300" /> ABOUT FOODIEHUB</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight text-white sm:text-5xl">Good food, <span className="text-orange-300">closer to home.</span></h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">FoodieHub connects hungry customers with the best local restaurants. We believe great food should be easy to order, fairly priced and delivered fresh. Every restaurant on FoodieHub is reviewed by real customers who have actually ordered from them.</p>
            <Link to="/restaurants" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand/25 transition hover:-translate-y-0.5 hover:bg-brand-dark">Explore restaurants <ArrowRight size={17} /></Link>
          </div>
          <div className="relative mx-auto flex aspect-square w-full max-w-xs items-center justify-center rounded-full border border-white/10 bg-white/[0.04] sm:max-w-sm">
            <div className="absolute inset-5 rounded-full border border-dashed border-white/15" />
            <div className="absolute inset-12 rounded-full border border-white/10" />
            <div className="relative flex h-32 w-32 items-center justify-center rounded-[2rem] bg-gradient-to-br from-brand to-orange-400 text-white shadow-2xl shadow-brand/30 sm:h-40 sm:w-40 sm:rounded-[2.5rem]">
              <UtensilsCrossed size={64} strokeWidth={1.5} />
            </div>
            <div className="absolute right-0 top-8 flex items-center gap-2 rounded-xl border border-white/10 bg-navy/80 px-3 py-2 text-xs font-semibold text-slate-100 shadow-xl backdrop-blur"><ShieldCheck size={16} className="text-emerald-400" /> Customer reviewed</div>
            <div className="absolute bottom-8 left-0 flex items-center gap-2 rounded-xl border border-white/10 bg-navy/80 px-3 py-2 text-xs font-semibold text-slate-100 shadow-xl backdrop-blur"><MapPin size={16} className="text-orange-300" /> Local favourites</div>
          </div>
        </div>
      </section>

      <section className="mt-12 md:mt-16">
        <div className="mb-7 max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">What matters to us</p>
          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">A better way to enjoy local food</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">From choosing a restaurant to receiving your meal, we keep the experience clear and convenient.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {highlights.map(({ Icon, title, text, tone }, index) => (
            <article key={title} className="group relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-navy sm:p-7">
              <span className="absolute right-6 top-6 text-xs font-bold tracking-widest text-slate-300 dark:text-slate-600">0{index + 1}</span>
              <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${tone} transition duration-300 group-hover:scale-105`}><Icon size={25} strokeWidth={1.8} /></div>
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
