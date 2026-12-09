import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { MapPin, Phone } from 'lucide-react';
import api, { errMsg } from '../services/api';
import { getSocket } from '../services/socket';
import { STATUS_COLOR, STATUS_LABEL, fmtDate, money } from '../utils/format';
import Empty from './Empty';
import GpsShare from './GpsShare';
import { PageLoader } from './Skeleton';
import { VegMark } from './FoodCard';

const NEXT = {
  restaurant: { placed: [['confirmed', 'Accept order', 'btn-primary'], ['rejected', 'Reject', 'btn-danger']], confirmed: [['preparing', 'Start preparing', 'btn-primary']], preparing: [['ready', 'Food is ready', 'btn-primary']] },
  admin: { placed: [['confirmed', 'Confirm', 'btn-primary'], ['cancelled', 'Cancel', 'btn-danger']], confirmed: [['preparing', 'Preparing', 'btn-primary'], ['cancelled', 'Cancel', 'btn-danger']], preparing: [['ready', 'Mark ready', 'btn-primary'], ['cancelled', 'Cancel', 'btn-danger']], ready: [['cancelled', 'Cancel', 'btn-danger']] },
  delivery: { assigned: [['picked_up', 'Picked up', 'btn-primary']], picked_up: [['out_for_delivery', 'Out for delivery', 'btn-primary']], out_for_delivery: [['delivered', 'Delivered & cash collected', 'btn-primary']] },
};

export default function OrdersManager({ role }) {
  const [tab, setTab] = useState('active');
  const [orders, setOrders] = useState([]);
  const [partners, setPartners] = useState([]);
  const [pick, setPick] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const tabRef = useRef(tab);
  tabRef.current = tab;

  const load = useCallback(async () => {
    try { const { data } = await api.get('/orders/manage', { params: { scope: tabRef.current } }); setOrders(data.data); } catch (e) { toast.error(errMsg(e)); } finally { setLoading(false); }
  }, []);

  useEffect(() => { setLoading(true); load(); }, [tab, load]);

  useEffect(() => {
    if (role === 'admin') api.get('/admin/partners').then((r) => setPartners(r.data.data)).catch(() => {});
  }, [role, orders.length]);

  useEffect(() => {
    const s = getSocket();
    if (!s) return;
    const onNew = (o) => { toast(`🔔 New order ${o.orderCode}`, { duration: 6000 }); load(); };
    s.on('order:new', onNew); s.on('order:update', load);
    return () => { s.off('order:new', onNew); s.off('order:update', load); };
  }, [load]);

  const act = async (fn, key) => {
    setBusy(key);
    try { await fn(); await load(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(''); }
  };
  const setStatus = (o, status) => act(() => api.put(`/orders/${o._id}/status`, { status }), o._id + status);
  const assign = (o) => (pick[o._id] ? act(() => api.put(`/orders/${o._id}/assign`, { partnerId: pick[o._id] }), o._id + 'assign') : toast.error('Select a delivery partner'));
  const accept = (o) => act(() => api.put(`/orders/${o._id}/accept-delivery`), o._id + 'accept');

  const tabs = ['active', 'history'];
  return (
    <div>
      <div className="mb-4 flex gap-2">
        {tabs.map((t) => <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize ${tab === t ? 'bg-brand text-white' : 'bg-white text-slate-600 dark:bg-navy dark:text-slate-300'}`}>{t === 'active' ? 'Active orders' : 'Order history'}</button>)}
      </div>
      {loading ? <PageLoader /> : !orders.length ? <Empty emoji="📭" title="No orders here" text={tab === 'active' ? 'New orders will appear here instantly.' : 'Completed orders will be listed here.'} /> : (
        <div className="grid gap-4 xl:grid-cols-2">
          {orders.map((o) => (
            <div key={o._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-bold">#{o.orderId}</p>
                  <p className="text-xs text-slate-500">{fmtDate(o.createdAt)}{role !== 'restaurant' && o.restaurant?.name ? ` • ${o.restaurant.name}` : ''}</p>
                </div>
                <span className={`badge ${STATUS_COLOR[o.status]}`}>{STATUS_LABEL[o.status]}</span>
              </div>
              <ul className="mt-3 space-y-1 text-sm">
                {o.items.map((i) => <li key={i.food} className="flex items-center gap-2"><VegMark veg={i.isVeg} /> {i.quantity} × {i.name}</li>)}
              </ul>
              {o.instructions && <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-800 dark:bg-amber-900/20 dark:text-amber-200">Note: {o.instructions}</p>}
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-sm dark:border-slate-800">
                <span>Cash on Delivery • <b className={o.paymentStatus === 'Paid' ? 'text-green-600' : 'text-amber-600'}>{o.paymentStatus}</b></span>
                <b>{money(o.bill.total)}</b>
              </div>

              {(role === 'admin' || role === 'delivery') && (
                <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <p className="flex items-start gap-1"><MapPin size={13} className="mt-0.5 shrink-0 text-brand" /><span><b>Deliver to:</b> {o.user?.name} • {o.address.house}, {o.address.street} {o.address.landmark && `(${o.address.landmark})`}, {o.address.city} {o.address.pincode}</span></p>
                  <p className="flex items-center gap-1"><Phone size={13} className="text-brand" /> {o.address.phone}</p>
                  {role === 'delivery' && <p className="flex items-start gap-1"><MapPin size={13} className="mt-0.5 shrink-0 text-green-600" /><span><b>Pickup:</b> {o.restaurant?.name}, {o.restaurant?.address}</span></p>}
                </div>
              )}
              {role === 'admin' && o.deliveryPartner && <p className="mt-2 text-xs">🛵 {o.deliveryPartner.user?.name} • {o.deliveryPartner.user?.phone}</p>}
              {role === 'restaurant' && o.deliveryPartner && <p className="mt-2 text-xs">🛵 Partner: {o.deliveryPartner.user?.name} • {o.deliveryPartner.user?.phone}</p>}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {(NEXT[role]?.[o.status] || []).filter(([s]) => !(role === 'delivery' && s === 'picked_up' && !o.partnerAccepted)).map(([status, label, cls]) => (
                  <button key={status} disabled={busy === o._id + status} onClick={() => setStatus(o, status)} className={`${cls} btn-sm`}>{label}</button>
                ))}
                {role === 'delivery' && o.status === 'assigned' && !o.partnerAccepted && <button onClick={() => accept(o)} disabled={busy === o._id + 'accept'} className="btn-primary btn-sm">Accept delivery</button>}
                {role === 'admin' && o.status === 'ready' && (
                  <>
                    <select className="input !w-auto !py-1.5 text-xs" value={pick[o._id] || ''} onChange={(e) => setPick({ ...pick, [o._id]: e.target.value })}>
                      <option value="">Assign partner…</option>
                      {partners.filter((p) => p.isAvailable).map((p) => <option key={p._id} value={p._id}>{p.user?.name} ({p.vehicle})</option>)}
                    </select>
                    <button onClick={() => assign(o)} className="btn-primary btn-sm">Assign</button>
                  </>
                )}
              </div>
              {role === 'delivery' && ['picked_up', 'out_for_delivery'].includes(o.status) && <GpsShare orderId={o._id} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
