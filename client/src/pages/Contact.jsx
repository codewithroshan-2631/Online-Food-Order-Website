import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Clock3, Headset, Mail, MapPin, Phone, Send } from 'lucide-react';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function SupportForm({ type = 'contact', title, withOrder = false, withRating = false }) {
  const { user } = useAuth();
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', subject: '', message: '', orderId: '', rating: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (!user) return;
    setF((current) => ({ ...current, name: current.name || user.name || '', email: current.email || user.email || '' }));
  }, [user]);

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Enter your name';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email';
    if (f.message.trim().length < 5) er.message = 'Please write at least 5 characters';
    if (withOrder && !f.orderId.trim()) er.orderId = 'Enter your order ID';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const { data } = await api.post('/support', { ...f, type, rating: f.rating || undefined });
      toast.success(data.message);
      setF({ ...f, subject: '', message: '', orderId: '', rating: '' });
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const field = (k, label, props = {}) => (
    <div><label className="label">{label}</label><input className="input" value={f[k]} onChange={set(k)} {...props} />{errors[k] && <p className="err">{errors[k]}</p>}</div>
  );

  return (
    <form onSubmit={submit} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-navy dark:shadow-black/10 sm:p-8">
      {title && <div className="mb-2"><p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">We would love to hear from you</p><h2 className="mt-2 text-2xl font-bold">{title}</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Share your question or feedback and our team will be in touch.</p></div>}
      <div className="grid gap-4 sm:grid-cols-2">{field('name', 'Name', { autoComplete: 'name', placeholder: 'Your name' })}{field('email', 'Email', { type: 'email', autoComplete: 'email', placeholder: 'you@example.com' })}</div>
      {withOrder && field('orderId', 'Order ID (e.g. FH1AB2C3)')}
      {!withRating && field('subject', 'Subject', { placeholder: 'How can we help?' })}
      {withRating && <div><label className="label">Rating</label><select className="input" value={f.rating} onChange={set('rating')}><option value="">Select...</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'\u2605'.repeat(n)} ({n})</option>)}</select></div>}
      <div><label className="label">Message</label><textarea rows={5} maxLength={2000} placeholder="Tell us how we can help..." className="input resize-y" value={f.message} onChange={set('message')} />{errors.message && <p className="err">{errors.message}</p>}</div>
      <button className="btn-primary w-full sm:w-auto" disabled={busy}><Send size={16} /> {busy ? 'Sending...' : 'Send message'}</button>
    </form>
  );
}

export default function Contact() {
  return (
    <main className="container-x max-w-6xl py-10 md:py-14">
      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-orange-50 via-white to-amber-50 px-6 py-8 dark:from-navy-deep dark:via-navy dark:to-navy-soft sm:px-9 md:py-10">
        <div className="absolute -right-12 -top-20 -z-10 h-64 w-64 rounded-full bg-brand/10 blur-3xl" />
        <span className="badge bg-brand-light text-brand"><Headset size={14} className="mr-1.5" /> CONTACT SUPPORT</span>
        <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">Let's make things <span className="text-brand">right.</span></h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">Questions about an order, a restaurant, or anything else? Send us a message or reach out using the details below.</p>
      </section>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <SupportForm title="Send us a message" />
        <aside className="space-y-4">
          <div className="rounded-3xl bg-navy p-6 text-white shadow-xl shadow-navy/15 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-300">Get in touch</p>
            <h2 className="mt-2 text-xl font-bold text-white">Contact details</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">Choose the way that works best for you.</p>
            <div className="mt-6 space-y-5">
              <a href="mailto:support@foodiehub.com" className="group flex items-center gap-3 text-sm transition hover:text-orange-300"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-orange-300"><Mail size={18} /></span><span><span className="block text-xs text-slate-400">Email us</span>support@foodiehub.com</span></a>
              <a href="tel:+919000000000" className="group flex items-center gap-3 text-sm transition hover:text-orange-300"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-orange-300"><Phone size={18} /></span><span><span className="block text-xs text-slate-400">Call us</span>+91 90000 00000</span></a>
              <div className="flex items-start gap-3 text-sm"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-orange-300"><MapPin size={18} /></span><span><span className="block text-xs text-slate-400">Visit us</span>FoodieHub HQ, Main Market Road</span></div>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-3xl border border-slate-100 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-navy">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-light text-brand dark:bg-brand/15"><Clock3 size={21} /></span>
            <div><h3 className="text-sm font-bold">Support hours</h3><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">9 AM - 11 PM, all days</p></div>
          </div>
        </aside>
      </div>
    </main>
  );
}
