import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import Empty from '../../components/Empty';
import { PageLoader } from '../../components/Skeleton';
import { fmtDate } from '../../utils/format';

export default function Notifications() {
  const [list, setList] = useState(null);
  useEffect(() => { api.get('/notifications').then((r) => { setList(r.data.data); if (r.data.unread) api.put('/notifications/read'); }); }, []);
  if (!list) return <PageLoader />;
  return (
    <div><h1 className="mb-4 text-xl font-bold">Notifications</h1>
      {!list.length ? <Empty emoji="🔔" title="You're all caught up" /> : <div className="space-y-2">{list.map((n) => <Link key={n._id} to={n.link || '#'} className={`card block p-4 ${n.isRead ? '' : '!border-brand'}`}><p className="font-semibold">{n.title}</p><p className="text-sm text-slate-500">{n.message}</p><p className="mt-1 text-xs text-slate-400">{fmtDate(n.createdAt)}</p></Link>)}</div>}
    </div>
  );
}
