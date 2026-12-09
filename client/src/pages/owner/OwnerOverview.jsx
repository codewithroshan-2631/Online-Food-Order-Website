import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../../services/api';
import { PageLoader } from '../../components/Skeleton';
import { StatCard } from '../admin/AdminDashboard';
import { money } from '../../utils/format';

export default function OwnerOverview() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get('/owner/stats').then((r) => setD(r.data)); }, []);
  if (!d) return <PageLoader />;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard emoji="💰" label="Sales (delivered, excl. fees)" value={money(d.revenue)} /><StatCard emoji="📦" label="Delivered orders" value={d.deliveredOrders} /><StatCard emoji="🆕" label="Orders today" value={d.todayOrders} /><StatCard emoji="⏳" label="Orders in progress" value={d.pendingOrders} /></div>
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="card p-5"><h2 className="mb-4 font-bold">Sales, last 14 days</h2><div className="h-64"><ResponsiveContainer><BarChart data={d.daily}><CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis dataKey="day" fontSize={11} /><YAxis fontSize={11} /><Tooltip formatter={(v) => money(v)} /><Bar dataKey="revenue" fill="#FF6B35" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
        <div className="card p-5"><h2 className="mb-3 font-bold">Top dishes</h2>{d.topItems.length ? <ol className="space-y-2 text-sm">{d.topItems.map((t, i) => <li key={t._id} className="flex justify-between"><span>{i + 1}. {t._id}</span><b>{t.quantity} sold</b></li>)}</ol> : <p className="text-sm text-slate-500">No sales yet.</p>}</div>
      </div>
    </div>
  );
}
