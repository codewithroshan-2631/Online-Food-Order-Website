import { useState } from 'react';
import { useEffect } from 'react';
import api from '../../services/api';
import { PageLoader } from '../../components/Skeleton';
import Empty from '../../components/Empty';
import { STATUS_COLOR, STATUS_LABEL, fmtDate, money } from '../../utils/format';

export default function DeliveryHistory() {
  const [list, setList] = useState(null);
  useEffect(() => { api.get('/orders/manage', { params: { scope: 'history' } }).then((r) => setList(r.data.data)); }, []);
  if (!list) return <PageLoader />;
  if (!list.length) return <Empty emoji="🛵" title="No completed deliveries yet" />;
  return <div className="space-y-3">{list.map((o) => <div key={o._id} className="card flex flex-wrap items-center justify-between gap-2 p-4 text-sm"><div><b>#{o.orderId}</b> • {o.restaurant?.name}<p className="text-xs text-slate-500">{fmtDate(o.createdAt)} • {o.address.city}</p></div><div className="flex items-center gap-3"><b>{money(o.bill.total)}</b><span className={`badge ${STATUS_COLOR[o.status]}`}>{STATUS_LABEL[o.status]}</span></div></div>)}</div>;
}
