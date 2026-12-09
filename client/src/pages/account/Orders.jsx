import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useCart } from '../../context/CartContext';
import Empty from '../../components/Empty';
import ReviewModal from '../../components/ReviewModal';
import SafeImage from '../../components/SafeImage';
import { PageLoader } from '../../components/Skeleton';
import { STATUS_COLOR, STATUS_LABEL, fmtDate, money } from '../../utils/format';

const FINAL = ['delivered', 'cancelled', 'rejected'];

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [tab, setTab] = useState('all');
  const [reviewing, setReviewing] = useState(null);
  const { refresh } = useCart();
  const navigate = useNavigate();

  const load = () => api.get('/orders/my').then((r) => setOrders(r.data.data)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); }, []);

  const reorder = async (o) => {
    try { const { data } = await api.post(`/orders/${o._id}/reorder`); await refresh(); toast.success(data.skipped ? `Cart ready (${data.skipped} unavailable item skipped)` : 'Items added to your cart'); navigate('/cart'); } catch (e) { toast.error(errMsg(e)); }
  };
  const openReview = async (o) => { const { data } = await api.get(`/orders/${o._id}`); setReviewing(data.order); };

  if (!orders) return <PageLoader />;
  const shown = orders.filter((o) => tab === 'all' || (tab === 'active' ? !FINAL.includes(o.status) : FINAL.includes(o.status)));
  return (
    <div>
      <h1 className="text-xl font-bold">My Orders</h1>
      <div className="mt-3 flex gap-2">{[['all', 'All'], ['active', 'Active'], ['history', 'History']].map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${tab === k ? 'bg-brand text-white' : 'bg-slate-100 dark:bg-navy'}`}>{l}</button>)}</div>
      {!shown.length ? <Empty emoji="🧾" title="No orders yet" to="/menu" cta="Order now" /> : (
        <div className="mt-4 space-y-4">
          {shown.map((o) => (
            <div key={o._id} className="card p-4">
              <div className="flex items-center gap-3"><SafeImage src={o.restaurant?.logo} className="h-12 w-12 rounded-xl" />
                <div className="flex-1"><p className="font-bold">{o.restaurant?.name}</p><p className="text-xs text-slate-500">#{o.orderId} • {fmtDate(o.createdAt)}</p></div>
                <span className={`badge ${STATUS_COLOR[o.status]}`}>{STATUS_LABEL[o.status]}</span></div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><b>{money(o.bill.total)} <span className="text-xs font-normal text-slate-500">• COD {o.paymentStatus}</span></b>
                <div className="flex gap-2"><Link to={`/orders/${o._id}`} className="btn-outline btn-sm">{FINAL.includes(o.status) ? 'Details' : 'Track'}</Link>{o.status === 'delivered' && <button className="btn-outline btn-sm" onClick={() => openReview(o)}>Rate</button>}<button className="btn-primary btn-sm" onClick={() => reorder(o)}>Reorder</button></div></div>
            </div>
          ))}
        </div>
      )}
      <ReviewModal order={reviewing} open={!!reviewing} onClose={() => setReviewing(null)} onChanged={() => { load(); setReviewing(null); }} />
    </div>
  );
}
