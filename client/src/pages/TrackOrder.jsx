import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPinOff, Phone } from 'lucide-react';
import api, { errMsg } from '../services/api';
import { getSocket } from '../services/socket';
import StatusTimeline from '../components/StatusTimeline';
import ReviewModal from '../components/ReviewModal';
import { PageLoader } from '../components/Skeleton';
import Empty from '../components/Empty';
import { STATUS_COLOR, STATUS_LABEL, fmtDate, fmtTime, money } from '../utils/format';

const MapView = dynamic(() => import('../components/MapView'), { ssr: false });

export default function TrackOrder() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState(false);
  const [live, setLive] = useState(null); // real GPS only
  const [review, setReview] = useState(false);

  const load = useCallback(() => api.get(`/orders/${id}`).then((r) => setOrder(r.data.order)).catch(() => setErr(true)), [id]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const s = getSocket();
    if (!s) return;
    const join = () => s.emit('order:join', id, (ack) => { if (ack?.lastLocation) setLive(ack.lastLocation); });
    const onUpdate = (p) => { if (p.orderId === id) { load(); toast(`Order update: ${STATUS_LABEL[p.status]}`, { icon: '📦' }); } };
    const onLoc = (p) => { if (p.orderId === id) setLive({ lat: p.lat, lng: p.lng, at: p.at }); };
    s.on('connect', join); s.on('order:update', onUpdate); s.on('order:location', onLoc);
    if (s.connected) join();
    return () => { s.emit('order:leave', id); s.off('connect', join); s.off('order:update', onUpdate); s.off('order:location', onLoc); };
  }, [id, load]);

  if (err) return <Empty emoji="😕" title="Order not found" to="/account/orders" cta="My orders" />;
  if (!order) return <PageLoader />;

  const inTransit = ['picked_up', 'out_for_delivery'].includes(order.status);
  const cancellable = ['placed', 'confirmed', 'preparing', 'ready'].includes(order.status);
  const dp = order.deliveryPartner?.user;
  const cancel = async () => { if (!window.confirm('Cancel this order?')) return; try { await api.put(`/orders/${id}/status`, { status: 'cancelled' }); toast.success('Order cancelled'); load(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <div className="container-x py-8">
      <Link to="/account/orders" className="text-sm text-brand">← My orders</Link>
      <div className="mt-2 flex flex-wrap items-center gap-3"><h1 className="section-title">Order #{order.orderId}</h1><span className={`badge ${STATUS_COLOR[order.status]}`}>{STATUS_LABEL[order.status]}</span></div>
      <p className="text-sm text-slate-500">Placed {fmtDate(order.createdAt)} • {order.restaurant.name}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="space-y-6">
          <div className="card p-5"><h2 className="mb-4 font-bold">Order progress</h2><StatusTimeline order={order} />{!['delivered', 'cancelled', 'rejected'].includes(order.status) && <p className="mt-4 rounded-lg bg-brand-light p-3 text-sm text-brand dark:bg-navy-soft">Estimated delivery by <b>{fmtTime(order.estimatedDelivery)}</b></p>}</div>
          {dp && (
            <div className="card p-5 text-sm"><h2 className="mb-2 font-bold">Delivery partner</h2><p>🛵 {dp.name} {order.deliveryPartner.vehicle && `• ${order.deliveryPartner.vehicle}`}</p><a className="mt-2 inline-flex items-center gap-2 text-brand" href={`tel:${dp.phone}`}><Phone size={14} /> {dp.phone}</a></div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between p-4"><h2 className="font-bold">Live tracking</h2>{live && inTransit && <span className="flex items-center gap-1 text-xs text-green-600"><span className="h-2 w-2 animate-pulse rounded-full bg-green-500" /> Live • {fmtTime(live.at)}</span>}</div>
            <div className="h-72">
              <MapView restaurant={order.restaurant.location} customer={order.address.location} partner={inTransit ? live : null} />
              {!order.restaurant.location?.lat && !order.address.location?.lat && !live && <div className="flex h-full items-center justify-center text-sm text-slate-500">Map unavailable for this order.</div>}
            </div>
            {!(inTransit && live) && (
              <p className="flex items-start gap-2 border-t border-slate-100 p-4 text-sm text-slate-500 dark:border-slate-800"><MapPinOff size={16} className="mt-0.5 shrink-0" />
                {inTransit ? 'The delivery partner has not shared a live GPS location yet. Showing the latest verified status: ' : 'Live delivery tracking starts once your order is picked up. Latest verified status: '}<b className="text-slate-700 dark:text-slate-200">{STATUS_LABEL[order.status]}</b></p>
            )}
          </div>

          <div className="card p-5">
            <h2 className="mb-3 font-bold">Order details</h2>
            <ul className="space-y-1 text-sm">{order.items.map((i) => <li key={i.food} className="flex justify-between"><span>{i.quantity} × {i.name}</span><span>{money(i.price * i.quantity)}</span></li>)}</ul>
            <div className="mt-3 space-y-1 border-t border-dashed pt-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{money(order.bill.subtotal)}</span></div>
              <div className="flex justify-between"><span>Delivery + packaging</span><span>{money(order.bill.deliveryFee + order.bill.packaging)}</span></div>
              <div className="flex justify-between"><span>GST</span><span>{money(order.bill.tax)}</span></div>
              {order.bill.couponDiscount > 0 && <div className="flex justify-between text-green-600"><span>Coupon {order.couponCode}</span><span>−{money(order.bill.couponDiscount)}</span></div>}
              <div className="flex justify-between text-base font-extrabold"><span>Total</span><span>{money(order.bill.total)}</span></div>
              <p className="text-xs text-slate-500">Cash on Delivery • Payment <b>{order.paymentStatus}</b></p>
            </div>
            <p className="mt-4 text-xs text-slate-500">Delivering to: {order.address.name}, {order.address.house}, {order.address.street} {order.address.city} - {order.address.pincode}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {cancellable && <button onClick={cancel} className="btn-danger btn-sm">Cancel order</button>}
              {order.status === 'delivered' && <button onClick={() => setReview(true)} className="btn-primary btn-sm">Rate &amp; review</button>}
              <Link to="/help" className="btn-outline btn-sm">Need help?</Link>
            </div>
          </div>
        </div>
      </div>
      <ReviewModal order={order} open={review} onClose={() => setReview(false)} onChanged={load} />
    </div>
  );
}
