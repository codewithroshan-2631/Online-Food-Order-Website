import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { PageLoader } from '../components/Skeleton';
import { fmtTime, money } from '../utils/format';

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  useEffect(() => { api.get(`/orders/${id}`).then((r) => setOrder(r.data.order)); }, [id]);
  if (!order) return <PageLoader />;
  return (
    <div className="container-x flex max-w-xl flex-col items-center py-14 text-center">
      <CheckCircle2 size={72} className="text-green-500" />
      <h1 className="mt-4 text-3xl font-extrabold">Order placed successfully!</h1>
      <p className="mt-1 text-slate-500">Thank you. {order.restaurant.name} has received your order.</p>
      <div className="card mt-6 w-full space-y-2 p-5 text-left text-sm">
        <div className="flex justify-between"><span>Order ID</span><b>{order.orderId}</b></div>
        <div className="flex justify-between"><span>Estimated delivery</span><b>{fmtTime(order.estimatedDelivery)}</b></div>
        <div className="flex justify-between"><span>Payment</span><b>Cash on Delivery · {order.paymentStatus}</b></div>
        <div className="flex justify-between border-t border-dashed pt-2 text-base"><span>Amount to pay</span><b>{money(order.bill.total)}</b></div>
      </div>
      <div className="mt-6 flex gap-3"><Link to={`/orders/${order._id}`} className="btn-primary">Track order</Link><Link to="/menu" className="btn-outline">Order more</Link></div>
    </div>
  );
}
