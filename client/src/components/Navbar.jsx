import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, MapPin, Menu, Moon, Search, ShoppingCart, Sun, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useLocationCity } from '../context/LocationContext';
import { roleHome } from '../utils/format';

const links = [['/', 'Home'], ['/restaurants', 'Restaurants'], ['/menu', 'Menu'], ['/offers', 'Offers'], ['/about', 'About Us'], ['/contact', 'Contact']];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { dark, toggle } = useTheme();
  const { city, cities, setCity } = useLocationCity();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    setQ(new URLSearchParams(location.search).get('search') || '');
  }, [location.search]);

  const submit = (e) => { e.preventDefault(); navigate(`/menu?search=${encodeURIComponent(q.trim())}`); setOpen(false); };
  const link = ({ isActive }) => `whitespace-nowrap text-sm font-medium transition hover:text-brand ${isActive ? 'text-brand' : 'text-slate-600 dark:text-slate-300'}`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-navy-deep/90">
      <div className="container-x flex h-16 items-center gap-4">
        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-navy dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-lg text-white">🍔</span>
          Foodie<span className="text-brand">Hub</span>
        </Link>

        <nav className="ml-6 hidden items-center gap-6 lg:flex">{links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={link}>{label}</NavLink>)}</nav>

        <div className="ml-auto flex items-center gap-1 md:ml-0 sm:gap-2">
          <label className="hidden items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 xl:flex">
            <MapPin size={14} className="text-brand" />
            <select value={city} onChange={(e) => setCity(e.target.value)} className="bg-transparent outline-none dark:bg-navy-deep" aria-label="Select city">
              <option value="">All locations</option>
              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <button onClick={toggle} className="rounded-full p-2 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Toggle dark mode">{dark ? <Sun size={20} /> : <Moon size={20} />}</button>
          {(!user || user.role === 'user') && (
            <Link to="/cart" className="relative rounded-full p-2 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Cart">
              <ShoppingCart size={20} />
              {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">{count}</span>}
            </Link>
          )}
          {user ? (
            <div className="relative">
              <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-3 dark:border-slate-700">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{user.name[0].toUpperCase()}</span>
                <span className="hidden max-w-[90px] truncate text-sm font-medium sm:block">{user.name.split(' ')[0]}</span>
              </button>
              {menu && (
                <div className="card absolute right-0 mt-2 w-52 p-2 text-sm" onClick={() => setMenu(false)}>
                  {user.role === 'user' ? (
                    <>
                      <Link className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700" to="/account"><User size={16} /> My Account</Link>
                      <Link className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700" to="/account/orders">My Orders</Link>
                      <Link className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700" to="/account/favourites">Favourites</Link>
                    </>
                  ) : (
                    <Link className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700" to={roleHome(user.role)}>Open Dashboard</Link>
                  )}
                  <button onClick={() => { logout(); navigate('/'); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-red-500 hover:bg-slate-100 dark:hover:bg-slate-700"><LogOut size={16} /> Logout</button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden gap-2 sm:flex">
              <Link to="/login" className="btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn-primary btn-sm">Register</Link>
            </div>
          )}
          <button className="rounded-full p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>

      <form onSubmit={submit} className="container-x pb-3">
        <div className="relative">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dishes, restaurants, or cuisines" className="input !rounded-full !py-3.5 pl-12 pr-16 text-base shadow-sm" aria-label="Search dishes, restaurants, or cuisines" />
          <button type="submit" aria-label="Search" className="absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white shadow-md transition hover:scale-105 hover:bg-brand-dark"><Search size={20} strokeWidth={2.5} /></button>
        </div>
      </form>

      {open && (
        <div className="border-t border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-navy-deep lg:hidden">
          <div className="grid gap-1">{links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">{label}</NavLink>)}</div>
          {!user && <div className="mt-3 flex gap-2"><Link to="/login" onClick={() => setOpen(false)} className="btn-outline flex-1">Login</Link><Link to="/register" onClick={() => setOpen(false)} className="btn-primary flex-1">Register</Link></div>}
        </div>
      )}
    </header>
  );
}
