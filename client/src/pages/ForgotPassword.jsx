import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { AuthShell } from './Login';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error('Enter a valid email');
    setBusy(true);
    try { await api.post('/auth/forgot-password', { email }); setSent(true); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <AuthShell title="Forgot password?" subtitle="We'll email you a reset link">
      {sent ? <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-300">If an account exists for <b>{email}</b>, a reset link is on its way. It's valid for 30 minutes.</p> : (
        <form onSubmit={submit} className="space-y-4"><div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div><button className="btn-primary w-full" disabled={busy}>Send reset link</button></form>
      )}
      <p className="mt-5 text-center text-sm"><Link to="/login" className="text-brand">← Back to login</Link></p>
    </AuthShell>
  );
}
