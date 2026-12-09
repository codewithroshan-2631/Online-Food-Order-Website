import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Tag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import SafeImage from '../components/SafeImage';
import Empty from '../components/Empty';
import { PageLoader } from '../components/Skeleton';
import { VegMark } from '../components/FoodCard';
import { money } from '../utils/format';

export function BillSummary({ bill, couponCode }) {
  if (!bill) return null;
  const row = (l, v, cls = '') => <div className={`flex justify-between text-sm ${cls}`}><span>{l}</span><span>{v}</span></div>;
  return (
    <div className="space-y-2">
      {row('Subtotal', money(bill.subtotal))}
      {bill.itemSavings > 0 && row('Item discounts (already applied)', `−${money(bill.itemSavings)}`, 'text-green-600')}
      {row('Delivery fee', bill.deliveryFee ? money(bill.deliveryFee) : 'Free')}
      {row('Packaging charges', money(bill.packaging))}
      {row('GST (5%)', money(bill.tax))}
      {bill.couponDiscount > 0 && row(`Coupon ${couponCode}`, `−${money(bill.couponDiscount)}`, 'text-green-600')}
      <div className="flex justify-between border-t border-dashed border-slate-300 pt-3 text-lg font-extrabold dark:border-slate-600"><span>Grand total</span><span>{money(bill.total)}</span></div>
    </div>
  );
}

export function CouponBox() {
  const { cart, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState('');
  if (cart.couponCode) return <div className="flex items-center justify-between rounded-xl bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-300"><span className="inline-flex items-center gap-2"><Tag size={16} /> <b>{cart.couponCode}</b> applied</span><button onClick={removeCoupon} aria-label="Remove coupon"><X size={16} /></button></div>;
  return (
    <form onSubmit={async (e) => { e.preventDefault(); if (code.trim() && (await applyCoupon(code.trim()))) setCode(''); }} className="flex gap-2">
      <input className="input uppercase" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} />
      <button className="btn-dark whitespace-nowrap">Apply</button>
    </form>
  );
}

export default function Cart() {
  const { user } = useAuth();
  const { cart, bill, loading, setQty, remove, clear } = useCart();
  const navigate = useNavigate();
  if (!user) return <Empty emoji="🔐" title="Log in to view your cart" text="Your cart is saved to your account." to="/login" cta="Login" />;
  if (user.role !== 'user') return <Empty emoji="🛒" title="Carts are for customer accounts" to="/" cta="Back to home" />;
  if (loading && !cart.items.length) return <PageLoader />;
  if (!cart.items.length) return <Empty emoji="🛒" title="Your cart is empty" text="Add something delicious from our restaurants." to="/menu" cta="Browse menu" />;

  const r = cart.restaurant;
  const closed = r && (!r.isOpen || !r.isActive);
  const below = bill && r && bill.subtotal < r.minOrder;
  const unavailable = cart.items.some((i) => !i.food.isAvailable);

  return (
    <div className="container-x py-8">
      <div className="flex items-center justify-between"><h1 className="section-title">Your Cart</h1><button onClick={clear} className="btn-outline btn-sm text-red-500"><Trash2 size={14} /> Clear cart</button></div>
      <p className="mt-1 text-sm text-slate-500">Ordering from <Link className="font-semibold text-brand" to={`/restaurants/${r?._id}`}>{r?.name}</Link></p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          {cart.items.map(({ food, quantity, lineTotal }) => (
            <div key={food._id} className="card flex gap-4 p-3">
              <SafeImage src={food.image} alt={food.name} className="h-24 w-24 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2"><p className="flex items-center gap-2 font-semibold"><VegMark veg={food.isVeg} /> <span className="truncate">{food.name}</span></p><button onClick={() => remove(food._id)} className="text-slate-400 hover:text-red-500" aria-label="Remove item"><Trash2 size={16} /></button></div>
                <p className="text-xs text-slate-500">{money(food.finalPrice)} each</p>
                {!food.isAvailable && <p className="text-xs font-semibold text-red-500">Currently unavailable, remove to continue</p>}
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center rounded-xl border border-brand"><button className="p-1.5 text-brand" onClick={() => setQty(food._id, quantity - 1)} aria-label="Decrease"><Minus size={15} /></button><span className="w-8 text-center text-sm font-bold">{quantity}</span><button className="p-1.5 text-brand" onClick={() => setQty(food._id, quantity + 1)} aria-label="Increase"><Plus size={15} /></button></div>
                  <b>{money(lineTotal)}</b>
                </div>
              </div>
            </div>
          ))}
        </div>
        <aside className="card h-fit space-y-4 p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Bill details</h2>
          <CouponBox />
          <BillSummary bill={bill} couponCode={cart.couponCode} />
          {closed && <p className="rounded-lg bg-red-50 p-2 text-xs text-red-600 dark:bg-red-900/20">This restaurant is currently closed.</p>}
          {below && <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-700 dark:bg-amber-900/20">Minimum order is {money(r.minOrder)}. Add {money(r.minOrder - bill.subtotal)} more.</p>}
          <button disabled={closed || below || unavailable} onClick={() => navigate('/checkout')} className="btn-primary w-full !py-3">Proceed to checkout</button>
          <p className="text-center text-xs text-slate-500">💵 Cash on Delivery only</p>
        </aside>
      </div>
    </div>
  );
}
