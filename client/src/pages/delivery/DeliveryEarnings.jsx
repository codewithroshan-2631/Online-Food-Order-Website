import { useEffect, useState } from 'react';
import api from '../../services/api';
import { PageLoader } from '../../components/Skeleton';
import { StatCard } from '../admin/AdminDashboard';
import { fmtDate, money } from '../../utils/format';

export default function DeliveryEarnings() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get('/delivery/earnings').then((r) => setD(r.data)); }, []);
  if (!d) return <PageLoader />;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3"><StatCard emoji="💰" label="Total earnings" value={money(d.totalEarnings)} /><StatCard emoji="🛵" label="Deliveries completed" value={d.totalDeliveries} /><StatCard emoji="💵" label="Cash collected (recent 100)" value={money(d.cashCollected)} /></div>
      <div className="card overflow-x-auto"><table className="w-full min-w-[480px] text-left text-sm"><thead className="border-b text-xs uppercase text-slate-500 dark:border-slate-800"><tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Restaurant</th><th className="px-4 py-3">Delivered</th><th className="px-4 py-3">Cash collected</th><th className="px-4 py-3">Earning</th></tr></thead>
        <tbody>{d.history.map((o) => <tr key={o._id} className="border-b last:border-0 dark:border-slate-800/60"><td className="px-4 py-3">#{o.orderId}</td><td className="px-4 py-3">{o.restaurant?.name}</td><td className="px-4 py-3">{fmtDate(o.paidAt || o.updatedAt)}</td><td className="px-4 py-3">{money(o.bill.total)}</td><td className="px-4 py-3 font-semibold text-green-600">{money(d.perDelivery)}</td></tr>)}{!d.history.length && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No deliveries yet.</td></tr>}</tbody></table></div>
    </div>
  );
}
