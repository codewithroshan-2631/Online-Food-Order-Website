import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import api, { errMsg } from '../../services/api';
import Modal from '../../components/Modal';
import { PageLoader } from '../../components/Skeleton';
import { money } from '../../utils/format';

const blank = { name: '', email: '', phone: '', password: '', vehicle: 'Bike', vehicleNumber: '', perDeliveryEarning: 40 };

export default function AdminPartners() {
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(blank);
  const load = () => api.get('/admin/partners').then((r) => setList(r.data.data));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try { await api.post('/admin/partners', f); toast.success('Delivery partner created'); setOpen(false); setF(blank); load(); } catch (err) { toast.error(errMsg(err)); }
  };
  const remove = async (p) => { if (!window.confirm(`Remove ${p.user?.name}?`)) return; try { await api.delete(`/admin/partners/${p._id}`); load(); } catch (e) { toast.error(errMsg(e)); } };
  const toggle = async (p) => { try { await api.put(`/admin/partners/${p._id}`, { isBlocked: !p.user.isBlocked }); load(); } catch (e) { toast.error(errMsg(e)); } };

  if (!list) return <PageLoader />;
  const fields = [['name', 'Name'], ['email', 'Email', 'email'], ['phone', 'Mobile'], ['password', 'Password', 'password'], ['vehicle', 'Vehicle'], ['vehicleNumber', 'Vehicle number'], ['perDeliveryEarning', 'Earning per delivery (₹)', 'number']];
  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Delivery Partners ({list.length})</h2><button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Add partner</button></div>
      <div className="card overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead className="border-b text-xs uppercase text-slate-500 dark:border-slate-800"><tr>{['Name', 'Contact', 'Vehicle', 'Deliveries', 'Earnings', 'Status', ''].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
        <tbody>{list.map((p) => (
          <tr key={p._id} className="border-b last:border-0 dark:border-slate-800/60"><td className="px-4 py-3">{p.user?.name}</td><td className="px-4 py-3">{p.user?.phone}<br /><span className="text-xs text-slate-500">{p.user?.email}</span></td><td className="px-4 py-3">{p.vehicle} {p.vehicleNumber}</td><td className="px-4 py-3">{p.totalDeliveries}</td><td className="px-4 py-3">{money(p.totalEarnings)}</td>
            <td className="px-4 py-3"><span className={`badge ${p.user?.isBlocked ? 'bg-red-100 text-red-700' : p.isAvailable ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{p.user?.isBlocked ? 'Blocked' : p.isAvailable ? 'Available' : 'Busy / offline'}</span></td>
            <td className="whitespace-nowrap px-4 py-3 text-right"><button className="btn-outline btn-sm" onClick={() => toggle(p)}>{p.user?.isBlocked ? 'Unblock' : 'Block'}</button> <button className="p-2 text-red-500" onClick={() => remove(p)} aria-label="Delete"><Trash2 size={16} /></button></td></tr>
        ))}</tbody></table></div>
      <Modal open={open} onClose={() => setOpen(false)} title="Add delivery partner" wide>
        <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">{fields.map(([k, l, t]) => <div key={k}><label className="label">{l}</label><input required={['name', 'email', 'phone', 'password'].includes(k)} type={t || 'text'} className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>)}
          <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" className="btn-outline" onClick={() => setOpen(false)}>Cancel</button><button className="btn-primary">Create</button></div></form>
      </Modal>
    </div>
  );
}
