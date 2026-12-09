import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AuthShell } from './Login';
import { validatePassword } from './Register';

export default function ResetPassword() {
  const { token } = useParams();
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ password: '', confirmPassword: '' });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const pe = validatePassword(f.password);
    if (pe) return toast.error(`Password: ${pe}`);
    if (f.password !== f.confirmPassword) return toast.error('Passwords do not match');
    setBusy(true);
    try { const { data } = await api.post(`/auth/reset-password/${token}`, f); loginWithToken(data); toast.success('Password updated'); navigate('/'); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <AuthShell title="Set a new password" subtitle="Choose a strong password">
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label">New password</label><input type="password" className="input" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        <div><label className="label">Confirm password</label><input type="password" className="input" autoComplete="new-password" value={f.confirmPassword} onChange={(e) => setF({ ...f, confirmPassword: e.target.value })} /></div>
        <button className="btn-primary w-full" disabled={busy}>Update password</button>
      </form>
    </AuthShell>
  );
}
