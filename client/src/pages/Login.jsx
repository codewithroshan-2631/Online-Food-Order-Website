import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';
import { roleHome } from '../utils/format';

export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-cream px-4 py-10 dark:bg-navy-deep">
      <div className="card w-full max-w-md p-8">
        <div className="mb-6 text-center"><div className="text-4xl">🍔</div><h1 className="mt-2 text-2xl font-extrabold">{title}</h1><p className="text-sm text-slate-500">{subtitle}</p></div>
        {children}
      </div>
    </div>
  );
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [f, setF] = useState({ identifier: '', password: '', remember: true });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!f.identifier.trim()) er.identifier = 'Enter your email or mobile number';
    if (!f.password) er.password = 'Enter your password';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const user = await login(f);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(user.role === 'user' ? state?.from || '/' : roleHome(user.role), { replace: true });
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to order your favourite food">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div><label className="label" htmlFor="identifier">Email or mobile number</label><input id="identifier" className="input" autoComplete="username" value={f.identifier} onChange={(e) => setF({ ...f, identifier: e.target.value })} />{errors.identifier && <p className="err">{errors.identifier}</p>}</div>
        <div><label className="label" htmlFor="password">Password</label>
          <div className="relative"><input id="password" type={show ? 'text' : 'password'} className="input pr-10" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /><button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" onClick={() => setShow(!show)} aria-label="Show password">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
          {errors.password && <p className="err">{errors.password}</p>}</div>
        <div className="flex items-center justify-between text-sm"><label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-brand" checked={f.remember} onChange={(e) => setF({ ...f, remember: e.target.checked })} /> Remember me</label><Link to="/forgot-password" className="text-brand hover:underline">Forgot password?</Link></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">New to FoodieHub? <Link to="/register" className="font-semibold text-brand">Create an account</Link></p>
    </AuthShell>
  );
}
