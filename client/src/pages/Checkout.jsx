import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Banknote } from 'lucide-react';
import api, { errMsg } from '../services/api';
import { useCart } from '../context/CartContext';
import AddressManager from '../components/AddressManager';
import Empty from '../components/Empty';
import { BillSummary, CouponBox } from './Cart';
import { money } from '../utils/format';

export default function Checkout() {
  const { cart, bill, refresh } = useCart();
  const navigate = useNavigate();
  const [addressId, setAddressId] = useState('');
  const [instructions, setInstructions] = useState('');
  const [busy, setBusy] = useState(false);

  if (!cart.items.length) return <Empty emoji="🛒" title="Nothing to checkout" to="/menu" cta="Browse menu" />;

  const place = async () => {
    if (!addressId) return toast.error('Please add or select a delivery address');
    setBusy(true);
    try {
      const { data } = await api.post('/orders', { addressId, instructions });
      await refresh();
      toast.success('Order placed!');
      navigate(`/order-success/${data.order._id}`, { replace: true });
    } catch (e) { toast.error(errMsg(e)); refresh().catch(() => {}); } finally { setBusy(false); }
  };

  return (
    <div className="container-x py-8">
      <h1 className="section-title">Checkout</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section><h2 className="mb-3 text-lg font-bold">1. Delivery address</h2><AddressManager selectedId={addressId} onSelect={setAddressId} /></section>
          <section><h2 className="mb-3 text-lg font-bold">2. Delivery instructions</h2><textarea className="input" rows={2} maxLength={300} placeholder="e.g. Ring the bell twice, leave at the door…" value={instructions} onChange={(e) => setInstructions(e.target.value)} /></section>
          <section>
            <h2 className="mb-3 text-lg font-bold">3. Payment</h2>
            <div className="card flex items-center gap-4 !border-brand p-4"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand"><Banknote /></span><div><p className="font-bold">Cash on Delivery</p><p className="text-sm text-slate-500">Pay cash to the delivery partner when your order arrives. Payment status stays <b>Pending</b> until delivery.</p></div></div>
          </section>
          <section>
            <h2 className="mb-3 text-lg font-bold">4. Review order · {cart.restaurant?.name}</h2>
            <div className="card divide-y divide-slate-100 dark:divide-slate-800">{cart.items.map(({ food, quantity, lineTotal }) => <div key={food._id} className="flex justify-between p-3 text-sm"><span>{quantity} × {food.name}</span><b>{money(lineTotal)}</b></div>)}</div>
            <Link to="/cart" className="mt-2 inline-block text-sm text-brand">Edit cart</Link>
          </section>
        </div>
        <aside className="card h-fit space-y-4 p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Bill details</h2>
          <CouponBox />
          <BillSummary bill={bill} couponCode={cart.couponCode} />
          <button onClick={place} disabled={busy} className="btn-primary w-full !py-3">{busy ? 'Placing order…' : `Place order · ${money(bill?.total)}`}</button>
          <p className="text-center text-xs text-slate-500">Final amounts are verified by our server when you place the order.</p>
        </aside>
      </div>
    </div>
  );
}
