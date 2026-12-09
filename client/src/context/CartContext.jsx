import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../services/api';
import { useAuth } from './AuthContext';
import Modal from '../components/Modal';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

const EMPTY = { restaurant: null, items: [], couponCode: '' };

export function CartProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState(EMPTY);
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(false);
  const [conflict, setConflict] = useState(null); // { food, quantity } waiting for the user to confirm replacing the cart

  const apply = useCallback((data) => {
    setCart(data.cart || EMPTY);
    setBill(data.bill || null);
    if (data.couponError) toast.error(data.couponError);
  }, []);

  useEffect(() => {
    if (user?.role !== 'user') { setCart(EMPTY); setBill(null); return; }
    setLoading(true);
    api.get('/cart').then((r) => apply(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [user, apply]);

  const run = useCallback(async (fn, okMsg) => {
    try { const { data } = await fn(); apply(data); if (okMsg) toast.success(okMsg); return true; } catch (e) { toast.error(errMsg(e)); return false; }
  }, [apply]);

  const add = useCallback(async (food, quantity = 1) => {
    if (!user) { toast('Please log in to add items to your cart', { icon: '🔐' }); navigate('/login', { state: { from: window.location.pathname } }); return; }
    if (user.role !== 'user') return toast.error('Only customer accounts can place orders');
    try {
      const { data } = await api.post('/cart/items', { foodId: food._id, quantity });
      apply(data); toast.success(`${food.name} added to cart`);
    } catch (e) {
      if (e.response?.data?.code === 'DIFFERENT_RESTAURANT') setConflict({ food, quantity });
      else toast.error(errMsg(e));
    }
  }, [user, navigate, apply]);

  const confirmReplace = async () => {
    const { food, quantity } = conflict;
    setConflict(null);
    await run(() => api.post('/cart/items', { foodId: food._id, quantity, replace: true }), `${food.name} added to a new cart`);
  };

  const value = useMemo(() => ({
    cart, bill, loading,
    count: cart.items.reduce((s, i) => s + i.quantity, 0),
    qtyOf: (id) => cart.items.find((i) => i.food._id === id)?.quantity || 0,
    add,
    setQty: (id, quantity) => run(() => api.put(`/cart/items/${id}`, { quantity })),
    remove: (id) => run(() => api.delete(`/cart/items/${id}`)),
    clear: () => run(() => api.delete('/cart'), 'Cart cleared'),
    applyCoupon: (code) => run(() => api.post('/cart/coupon', { code }), 'Coupon applied'),
    removeCoupon: () => run(() => api.delete('/cart/coupon')),
    refresh: () => api.get('/cart').then((r) => apply(r.data)),
  }), [cart, bill, loading, add, run, apply]);

  return (
    <CartContext.Provider value={value}>
      {children}
      <Modal open={!!conflict} onClose={() => setConflict(null)} title="Start a new cart?">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Your cart already has items from <b>{cart.restaurant?.name}</b>. Each restaurant's order is processed separately, so we can't combine items from
          <b> {conflict?.food?.restaurant?.name || 'another restaurant'}</b> in the same order.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn-outline" onClick={() => setConflict(null)}>Keep current cart</button>
          <button className="btn-primary" onClick={confirmReplace}>Clear &amp; add new item</button>
        </div>
      </Modal>
    </CartContext.Provider>
  );
}
