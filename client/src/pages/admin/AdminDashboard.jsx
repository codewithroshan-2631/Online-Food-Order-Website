import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../../services/api';
import { PageLoader } from '../../components/Skeleton';
import { money } from '../../utils/format';

export const StatCard = ({ label, value, emoji }) => <div className="card flex items-center gap-4 p-5"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-2xl dark:bg-navy-soft">{emoji}</span><div><p className="text-xs text-slate-500">{label}</p><p className="text-2xl font-extrabold">{value}</p></div></div>;

export default function AdminDashboard() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get('/admin/stats').then((r) => setD(r.data)); }, []);
  if (!d) return <PageLoader />;
  const t = d.totals;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard emoji="💰" label="Total revenue (delivered)" value={money(t.revenue)} /><StatCard emoji="📦" label="Total orders" value={t.totalOrders} />
        <StatCard emoji="👥" label="Total users" value={t.totalUsers} /><StatCard emoji="🏪" label="Restaurants" value={t.totalRestaurants} />
        <StatCard emoji="🍕" label="Food items" value={t.totalFoods} /><StatCard emoji="⏳" label="Pending orders" value={t.pending} />
        <StatCard emoji="✅" label="Completed orders" value={t.completed} /><StatCard emoji="❌" label="Cancelled orders" value={t.cancelled} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card p-5"><h2 className="mb-4 font-bold">Monthly revenue</h2><div className="h-72"><ResponsiveContainer><BarChart data={d.monthlyRevenue}><CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis dataKey="month" fontSize={11} /><YAxis fontSize={11} /><Tooltip formatter={(v) => money(v)} /><Bar dataKey="revenue" fill="#FF6B35" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
        <div className="card p-5"><h2 className="mb-4 font-bold">Daily orders (last 14 days)</h2><div className="h-72"><ResponsiveContainer><LineChart data={d.dailyOrders}><CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis dataKey="day" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} /><Tooltip /><Line type="monotone" dataKey="orders" stroke="#17202A" strokeWidth={3} dot={{ r: 3 }} /></LineChart></ResponsiveContainer></div></div>
      </div>
    </div>
  );
}
