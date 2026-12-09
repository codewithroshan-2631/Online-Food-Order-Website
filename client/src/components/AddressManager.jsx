import { useEffect, useState } from 'react';
import { Check, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from './Modal';

const blank = (user) => ({ label: 'Home', name: user?.name || '', phone: user?.phone || '', house: '', street: '', landmark: '', city: '', state: '', pincode: '', isDefault: false, location: null });

// Used on both Checkout (selectable) and the account Addresses page
export default function AddressManager({ selectedId, onSelect, onLoaded }) {
  const { user } = useAuth();
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null);
  const [f, setF] = useState(blank(user));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data } = await api.get('/addresses');
    setList(data.data); onLoaded?.(data.data);
    if (onSelect && !data.data.some((a) => a._id === selectedId)) onSelect((data.data.find((a) => a.isDefault) || data.data[0])?._id || '');
  };
  useEffect(() => { load().catch((e) => toast.error(errMsg(e))); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const open = (a) => { setF(a ? { ...blank(user), ...a } : blank(user)); setErrors({}); setEditing(a || {}); };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const useGps = () => {
    if (!navigator.geolocation) return toast.error('Location is not supported');
    navigator.geolocation.getCurrentPosition(
      (p) => { setF((x) => ({ ...x, location: { lat: p.coords.latitude, lng: p.coords.longitude } })); toast.success('Location pinned'); },
      () => toast.error('Could not get your location'), { enableHighAccuracy: true, timeout: 10000 });
  };

  const save = async (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Required';
    if (!/^[6-9]\d{9}$/.test(f.phone)) er.phone = 'Enter a valid 10-digit mobile number';
    if (!f.house.trim()) er.house = 'Required';
    if (!f.city.trim()) er.city = 'Required';
    if (!f.state.trim()) er.state = 'Required';
    if (!/^\d{6}$/.test(f.pincode)) er.pincode = 'PIN code must be 6 digits';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const body = { ...f }; delete body._id; delete body.user; delete body.createdAt; delete body.updatedAt; delete body.__v;
      if (!body.location) delete body.location;
      if (editing._id) await api.put(`/addresses/${editing._id}`, body); else await api.post('/addresses', body);
      toast.success('Address saved'); setEditing(null); await load();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const remove = async (a) => { if (!window.confirm('Delete this address?')) return; try { await api.delete(`/addresses/${a._id}`); toast.success('Address deleted'); load(); } catch (e) { toast.error(errMsg(e)); } };

  const text = (k, label, extra = {}) => <div><label className="label">{label}</label><input className="input" value={f[k] || ''} onChange={set(k)} {...extra} />{errors[k] && <p className="err">{errors[k]}</p>}</div>;

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        {(list || []).map((a) => (
          <div key={a._id} onClick={() => onSelect?.(a._id)} className={`card relative p-4 text-sm ${onSelect ? 'cursor-pointer' : ''} ${selectedId === a._id ? '!border-brand ring-2 ring-brand/30' : ''}`}>
            {selectedId === a._id && <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-white"><Check size={12} /></span>}
            <p className="flex items-center gap-2 font-bold"><MapPin size={15} className="text-brand" /> {a.label} {a.isDefault && <span className="badge bg-brand-light text-brand">Default</span>}</p>
            <p className="mt-1">{a.name} • {a.phone}</p>
            <p className="text-slate-500">{a.house}{a.street && `, ${a.street}`}{a.landmark && ` (${a.landmark})`}, {a.city}, {a.state} - {a.pincode}</p>
            <div className="mt-2 flex gap-1" onClick={(e) => e.stopPropagation()}>
              <button className="btn-outline btn-sm" onClick={() => open(a)}><Pencil size={12} /> Edit</button>
              <button className="btn-outline btn-sm text-red-500" onClick={() => remove(a)}><Trash2 size={12} /> Delete</button>
            </div>
          </div>
        ))}
        <button onClick={() => open(null)} className="flex min-h-[110px] items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 text-sm font-semibold text-slate-500 hover:border-brand hover:text-brand dark:border-slate-600"><Plus size={18} /> Add new address</button>
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? 'Edit address' : 'Add new address'} wide>
        <form onSubmit={save} className="grid gap-3 sm:grid-cols-2" noValidate>
          <div><label className="label">Save as</label><select className="input" value={f.label} onChange={set('label')}>{['Home', 'Work', 'Other'].map((l) => <option key={l}>{l}</option>)}</select></div>
          {text('name', 'Customer name')}{text('phone', 'Mobile number', { maxLength: 10 })}{text('house', 'House / Flat number')}
          {text('street', 'Street / Area')}{text('landmark', 'Landmark')}{text('city', 'City')}{text('state', 'State')}{text('pincode', 'PIN code', { maxLength: 6 })}
          <div className="flex items-end gap-3"><button type="button" className="btn-outline btn-sm" onClick={useGps}><MapPin size={14} /> {f.location ? 'Location pinned ✓' : 'Pin my location (optional)'}</button></div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" className="h-4 w-4 accent-brand" checked={!!f.isDefault} onChange={(e) => setF({ ...f, isDefault: e.target.checked })} /> Make this my default address</label>
          <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" className="btn-outline" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" disabled={busy}>Save address</button></div>
        </form>
      </Modal>
    </div>
  );
}
