import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import SafeImage from '../../components/SafeImage';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({ name: user.name, phone: user.phone });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    if (f.name.trim().length < 2) return toast.error('Enter a valid name');
    if (!/^[6-9]\d{9}$/.test(f.phone)) return toast.error('Enter a valid 10-digit mobile number');
    const fd = new FormData(); fd.append('name', f.name); fd.append('phone', f.phone); if (file) fd.append('avatar', file);
    setBusy(true);
    try { const { data } = await api.put('/users/profile', fd); setUser(data.user); toast.success('Profile updated'); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const resend = async () => { try { await api.post('/auth/resend-verification'); toast.success('Verification email sent'); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <div className="card max-w-xl p-6">
      <h1 className="text-xl font-bold">My Profile</h1>
      <form onSubmit={save} className="mt-5 space-y-4">
        <div className="flex items-center gap-4">{user.avatar ? <SafeImage src={user.avatar} className="h-16 w-16 rounded-full" /> : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand text-2xl font-bold text-white">{user.name[0]}</span>}<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="text-xs" /></div>
        <div><label className="label">Full name</label><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label">Mobile number</label><input className="input" maxLength={10} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
        <div><label className="label">Email</label><input className="input opacity-70" value={user.email} disabled />{user.emailVerified ? <p className="mt-1 text-xs text-green-600">✓ Verified</p> : <p className="mt-1 text-xs text-amber-600">Not verified. <button type="button" onClick={resend} className="underline">Resend verification email</button></p>}</div>
        <button className="btn-primary" disabled={busy}>Save changes</button>
      </form>
    </div>
  );
}
