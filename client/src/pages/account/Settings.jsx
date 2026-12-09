import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { validatePassword } from '../Register';

export default function Settings() {
  const { logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [f, setF] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const pe = validatePassword(f.newPassword);
    if (!f.currentPassword) return toast.error('Enter your current password');
    if (pe) return toast.error(`New password: ${pe}`);
    if (f.newPassword !== f.confirm) return toast.error('Passwords do not match');
    setBusy(true);
    try { await api.put('/auth/password', { currentPassword: f.currentPassword, newPassword: f.newPassword }); toast.success('Password changed'); setF({ currentPassword: '', newPassword: '', confirm: '' }); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <div className="max-w-xl space-y-6">
      <div className="card p-6"><h1 className="text-xl font-bold">Account Settings</h1><label className="mt-4 flex items-center justify-between text-sm">Dark mode<input type="checkbox" className="h-5 w-5 accent-brand" checked={dark} onChange={toggle} /></label></div>
      <form onSubmit={submit} className="card space-y-4 p-6"><h2 className="font-bold">Change password</h2>
        {[['currentPassword', 'Current password'], ['newPassword', 'New password'], ['confirm', 'Confirm new password']].map(([k, l]) => <div key={k}><label className="label">{l}</label><input type="password" className="input" autoComplete={k === 'currentPassword' ? 'current-password' : 'new-password'} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>)}
        <button className="btn-primary" disabled={busy}>Update password</button></form>
      <button className="btn-outline text-red-500" onClick={() => { logout(); navigate('/'); }}>Logout</button>
    </div>
  );
}
