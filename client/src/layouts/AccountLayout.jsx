import { NavLink, Outlet } from 'react-router-dom';
import { Bell, Heart, MapPin, Package, Settings, User } from 'lucide-react';

const links = [['/account', 'My Profile', User, true], ['/account/orders', 'My Orders', Package], ['/account/addresses', 'Saved Addresses', MapPin], ['/account/favourites', 'Favourites', Heart], ['/account/notifications', 'Notifications', Bell], ['/account/settings', 'Settings', Settings]];

export default function AccountLayout() {
  return (
    <div className="container-x grid gap-6 py-8 lg:grid-cols-[240px_1fr]">
      <nav className="card no-scrollbar flex h-fit gap-1 overflow-x-auto p-2 lg:flex-col">
        {links.map(([to, label, Icon, end]) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-brand text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}><Icon size={17} /> {label}</NavLink>
        ))}
      </nav>
      <div className="min-w-0"><Outlet /></div>
    </div>
  );
}
