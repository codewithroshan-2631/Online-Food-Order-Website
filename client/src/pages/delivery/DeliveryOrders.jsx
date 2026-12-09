import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import OrdersManager from '../../components/OrdersManager';

export default function DeliveryOrders() {
  const [me, setMe] = useState(null);
  useEffect(() => { api.get('/delivery/me').then((r) => setMe(r.data.data)); }, []);
  const toggle = async () => { try { const { data } = await api.put('/delivery/availability', { isAvailable: !me.isAvailable }); setMe(data.data); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div>
      {me && <div className="card mb-5 flex items-center justify-between p-4"><div><p className="font-bold">{me.isAvailable ? '🟢 You are available for deliveries' : '🟠 You are offline / on a delivery'}</p><p className="text-xs text-slate-500">Admin assigns ready orders to available partners.</p></div><button onClick={toggle} className="btn-outline btn-sm">{me.isAvailable ? 'Go offline' : 'Go online'}</button></div>}
      <OrdersManager role="delivery" />
    </div>
  );
}
