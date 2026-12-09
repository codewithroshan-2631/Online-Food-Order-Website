import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { PageLoader } from '../../components/Skeleton';
import { STATUS_LABEL, money } from '../../utils/format';

export default function AdminReports() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get('/admin/reports').then((r) => setD(r.data)); }, []);
  const exportCsv = async () => {
    try {
      const { data } = await api.get('/admin/reports/orders.csv', { responseType: 'blob' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = 'foodiehub-orders.csv'; a.click(); URL.revokeObjectURL(a.href);
    } catch (e) { toast.error(errMsg(e)); }
  };
  if (!d) return <PageLoader />;
  const table = (title, head, rows) => (
    <div className="card overflow-x-auto p-5"><h2 className="mb-3 font-bold">{title}</h2><table className="w-full text-sm"><thead className="text-left text-xs uppercase text-slate-500"><tr>{head.map((h) => <th key={h} className="py-2">{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i} className="border-t dark:border-slate-800">{r.map((c, j) => <td key={j} className="py-2">{c}</td>)}</tr>)}{!rows.length && <tr><td className="py-4 text-slate-500" colSpan={head.length}>No data yet</td></tr>}</tbody></table></div>
  );
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><h2 className="text-xl font-bold">Reports</h2><button className="btn-primary" onClick={exportCsv}><Download size={16} /> Export orders (CSV)</button></div>
      <div className="grid gap-6 xl:grid-cols-2">
        {table('Top restaurants by revenue', ['Restaurant', 'Orders', 'Revenue'], d.topRestaurants.map((r) => [r.name, r.orders, money(r.revenue)]))}
        {table('Best selling dishes', ['Dish', 'Qty sold', 'Revenue'], d.topFoods.map((r) => [r._id, r.quantity, money(r.revenue)]))}
        {table('Orders by status', ['Status', 'Orders'], d.byStatus.map((r) => [STATUS_LABEL[r._id] || r._id, r.count]))}
        {table('Cash on Delivery collection', ['Payment status', 'Orders', 'Amount'], d.payments.map((r) => [r._id, r.count, money(r.amount)]))}
      </div>
    </div>
  );
}
