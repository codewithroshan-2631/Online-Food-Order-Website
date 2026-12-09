import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';
import { AuthShell } from './Login';

export const validatePassword = (p) => (p.length < 8 ? 'At least 8 characters' : !/[A-Za-z]/.test(p) ? 'Include a letter' : !/\d/.test(p) ? 'Include a number' : '');

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email address';
    if (!/^[6-9]\d{9}$/.test(f.phone)) er.phone = 'Enter a valid 10-digit mobile number';
    if (validatePassword(f.password)) er.password = validatePassword(f.password);
    if (f.password !== f.confirmPassword) er.confirmPassword = 'Passwords do not match';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try { await register(f); toast.success('Account created! Check your email to verify it.'); navigate('/'); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const fields = [['name', 'Full name', 'text', 'name'], ['email', 'Email address', 'email', 'email'], ['phone', 'Mobile number', 'tel', 'tel'], ['password', 'Password', 'password', 'new-password'], ['confirmPassword', 'Confirm password', 'password', 'new-password']];
  return (
    <AuthShell title="Create your account" subtitle="Join FoodieHub and start ordering">
      <form onSubmit={submit} className="space-y-3" noValidate>
        {fields.map(([k, label, type, ac]) => <div key={k}><label className="label" htmlFor={k}>{label}</label><input id={k} type={type} autoComplete={ac} maxLength={k === 'phone' ? 10 : undefined} className="input" value={f[k]} onChange={set(k)} />{errors[k] && <p className="err">{errors[k]}</p>}</div>)}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account…' : 'Register'}</button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-semibold text-brand">Login</Link></p>
    </AuthShell>
  );
}
