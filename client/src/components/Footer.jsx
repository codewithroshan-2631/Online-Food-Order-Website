import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, MessageCircle, UtensilsCrossed } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { const { data } = await api.post('/newsletter', { email }); toast.success(data.message); setEmail(''); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" className="input" aria-label="Email for newsletter" />
      <button disabled={busy} className="btn-primary whitespace-nowrap">Subscribe</button>
    </form>
  );
}

export default function Footer() {
  const col = (title, items) => (
    <div>
      <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">{title}</h4>
      <ul className="space-y-2 text-sm text-slate-400">{items.map(([to, label]) => <li key={label}><Link className="transition hover:text-brand" to={to}>{label}</Link></li>)}</ul>
    </div>
  );
  const socials = [
    { label: 'Instagram', href: 'https://www.instagram.com/roshan_manjhi_2631?dmpr=Z3hqbDk1N2EzbDN0', Icon: Instagram, hover: 'hover:border-pink-400/50 hover:bg-gradient-to-br hover:from-purple-600 hover:via-pink-500 hover:to-orange-400' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/roshan-manjhi-a51687313', Icon: Linkedin, hover: 'hover:border-sky-400/50 hover:bg-[#0A66C2]' },
    { label: 'WhatsApp', href: 'https://wa.me/919022786935?s=t', Icon: MessageCircle, hover: 'hover:border-green-400/50 hover:bg-[#25D366] hover:text-[#10251a]' },
    { label: 'Facebook', href: 'https://www.facebook.com/share/1Fgj5eMSum/', Icon: Facebook, hover: 'hover:border-blue-400/50 hover:bg-[#1877F2]' },
  ];

  return (
    <footer className="relative mt-16 overflow-hidden bg-gradient-to-br from-navy via-navy to-[#111827] text-slate-300">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-orange-300 to-brand" />
      <div className="container-x grid gap-x-10 gap-y-10 py-14 sm:grid-cols-2 lg:grid-cols-6 lg:gap-8 lg:py-16">
        <div className="sm:col-span-2 lg:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2 text-xl font-extrabold text-white"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand shadow-lg shadow-brand/25"><UtensilsCrossed size={20} /></span> Foodie<span className="-ml-2 text-brand">Hub</span></Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">Order your favourite meals from the best restaurants near you. Fresh, fast and delivered to your doorstep. Pay cash on delivery.</p>
          <h4 className="mb-3 mt-6 text-xs font-bold uppercase tracking-[0.18em] text-slate-300">Follow Roshan</h4>
          <div className="flex flex-wrap gap-3">
            {socials.map(({ label, href, Icon, hover }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Roshan on ${label}`} title={label} className={`flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:-translate-y-1 hover:text-white ${hover}`}>
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>
        <div className="pt-1">{col('Company', [['/about', 'About Us'], ['/contact', 'Contact'], ['/offers', 'Offers'], ['/faq', 'FAQ']])}</div>
        <div className="pt-1">{col('Explore', [['/restaurants', 'Restaurants'], ['/menu', 'Menu'], ['/menu?category=pizza', 'Pizza'], ['/menu?category=biryani', 'Biryani']])}</div>
        <div className="pt-1">{col('Support', [['/help', 'Help & Support'], ['/faq', 'FAQs'], ['/account/orders', 'Track Order']])}</div>
        <div className="pt-1">
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">Need help?</h4>
          <p className="text-sm leading-relaxed text-slate-400">Questions about an order? Message Roshan directly on WhatsApp.</p>
          <a href="https://wa.me/919022786935?s=t" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-3 py-2 text-sm font-bold text-[#10251a] transition hover:-translate-y-0.5 hover:bg-[#1fba59]"><MessageCircle size={16} /> Chat on WhatsApp</a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-center text-xs text-slate-500 sm:flex-row sm:text-left">
          <p>&copy; {new Date().getFullYear()} FoodieHub. All rights reserved.</p>
          <p>Made for good food and good people.</p>
        </div>
      </div>
    </footer>
  );
}
