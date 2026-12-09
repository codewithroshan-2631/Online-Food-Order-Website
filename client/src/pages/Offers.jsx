import { useEffect, useState } from 'react';
import { Copy, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { PageLoader } from '../components/Skeleton';
import Empty from '../components/Empty';
import { fmtDate, money } from '../utils/format';

export default function Offers() {
  const [list, setList] = useState(null);
  useEffect(() => { api.get('/coupons').then((r) => setList(r.data.data)).catch(() => setList([])); }, []);
  if (!list) return <PageLoader />;
  return (
    <div className="container-x py-8">
      <h1 className="section-title">Offers &amp; Coupons</h1>
      <p className="mt-1 text-sm text-slate-500">Apply a coupon code in your cart at checkout.</p>
      {!list.length ? <Empty emoji="🏷️" title="No active offers" text="Check back soon for new deals." /> : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {list.map((o) => (
            <div key={o._id} className="card relative overflow-hidden p-6">
              <Tag className="absolute -right-4 -top-4 h-24 w-24 rotate-12 text-brand/10" />
              <p className="text-xs font-semibold uppercase text-brand">{o.firstOrderOnly ? 'First order only' : 'Limited time'}</p>
              <p className="mt-1 text-3xl font-extrabold">{o.type === 'percent' ? `${o.value}% OFF` : `${money(o.value)} OFF`}</p>
              <p className="mt-1 text-sm text-slate-500">{o.description}</p>
              <ul className="mt-3 space-y-0.5 text-xs text-slate-500">
                {o.minOrder > 0 && <li>• Minimum order {money(o.minOrder)}</li>}
                {o.maxDiscount > 0 && <li>• Maximum discount {money(o.maxDiscount)}</li>}
                <li>• Valid until {fmtDate(o.expiresAt)}</li>
              </ul>
              <button onClick={() => { navigator.clipboard?.writeText(o.code); toast.success(`Copied ${o.code}`); }} className="mt-4 inline-flex items-center gap-2 rounded-lg border-2 border-dashed border-brand px-4 py-2 font-bold tracking-widest text-brand"><Copy size={14} /> {o.code}</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
