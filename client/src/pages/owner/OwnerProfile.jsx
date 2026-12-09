import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import SafeImage from '../../components/SafeImage';
import { PageLoader } from '../../components/Skeleton';
import { INDIAN_STATES } from '../../context/LocationContext';

export default function OwnerProfile() {
  const [f, setF] = useState(null);
  const [files, setFiles] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get('/owner/restaurant').then((r) => setF({ ...r.data.data, cuisine: r.data.data.cuisine.join(', ') })); }, []);
  if (!f) return <PageLoader />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    ['name', 'description', 'cuisine', 'deliveryTime', 'minOrder', 'packagingCharge', 'address', 'city', 'state', 'openTime', 'closeTime'].forEach((k) => fd.append(k, f[k] ?? ''));
    fd.append('isOpen', String(!!f.isOpen));
    Object.entries(files).forEach(([k, v]) => v && fd.append(k, v));
    setBusy(true);
    try { const { data } = await api.put('/owner/restaurant', fd); setF({ ...data.data, cuisine: data.data.cuisine.join(', ') }); setFiles({}); toast.success('Restaurant updated'); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const inp = (k, label, type = 'text') => <div><label className="label">{label}</label><input type={type} className="input" value={f[k] ?? ''} onChange={set(k)} /></div>;
  return (
    <form onSubmit={save} className="card grid max-w-3xl gap-4 p-6 sm:grid-cols-2">
      <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm sm:col-span-2 dark:bg-navy-soft"><input type="checkbox" className="h-5 w-5 accent-brand" checked={!!f.isOpen} onChange={(e) => setF({ ...f, isOpen: e.target.checked })} /> <span><b>Accepting orders</b> (turn off to pause the restaurant)</span></label>
      {inp('name', 'Restaurant name')}{inp('cuisine', 'Cuisine (comma separated)')}
      <div className="sm:col-span-2"><label className="label">Description</label><textarea rows={3} className="input" value={f.description} onChange={set('description')} /></div>
      {inp('address', 'Address')}{inp('city', 'City')}<div><label className="label">State</label><select className="input" value={f.state ?? ''} onChange={set('state')}><option value="">Select state or union territory</option>{INDIAN_STATES.map((state) => <option key={state}>{state}</option>)}</select></div>{inp('openTime', 'Opens at', 'time')}{inp('closeTime', 'Closes at', 'time')}
      {inp('deliveryTime', 'Delivery time (min)', 'number')}{inp('minOrder', 'Minimum order (₹)', 'number')}{inp('packagingCharge', 'Packaging charge (₹)', 'number')}
      <div className="text-xs text-slate-500">Delivery charge: ₹{f.deliveryCharge} (set by admin)</div>
      {[['logo', 'Logo'], ['coverImage', 'Cover image']].map(([k, l]) => <div key={k}><label className="label">{l}</label><div className="flex items-center gap-3"><SafeImage src={files[k] ? URL.createObjectURL(files[k]) : f[k]} className="h-14 w-14 rounded-lg" /><input type="file" accept="image/*" className="text-xs" onChange={(e) => setFiles({ ...files, [k]: e.target.files[0] })} /></div></div>)}
      <div className="sm:col-span-2"><button className="btn-primary" disabled={busy}>Save changes</button></div>
    </form>
  );
}
