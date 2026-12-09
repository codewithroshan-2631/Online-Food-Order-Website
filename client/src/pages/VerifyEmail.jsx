import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../services/api';
import { AuthShell } from './Login';

export default function VerifyEmail() {
  const { token } = useParams();
  const [state, setState] = useState({ loading: true });
  useEffect(() => { api.get(`/auth/verify/${token}`).then(() => setState({ ok: true })).catch((e) => setState({ error: errMsg(e) })); }, [token]);
  return (
    <AuthShell title="Email verification" subtitle="">
      {state.loading ? <p className="text-center text-sm">Verifying…</p> : state.ok ? <p className="text-center text-green-600">✅ Your email has been verified.</p> : <p className="text-center text-red-500">{state.error}</p>}
      <p className="mt-5 text-center"><Link className="btn-primary" to="/">Go to FoodieHub</Link></p>
    </AuthShell>
  );
}
