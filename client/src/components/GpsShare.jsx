import { useEffect, useRef, useState } from 'react';
import { Navigation } from 'lucide-react';
import toast from 'react-hot-toast';
import { getSocket } from '../services/socket';

// Streams the delivery partner's REAL device GPS to the order room via Socket.IO.
export default function GpsShare({ orderId }) {
  const [on, setOn] = useState(false);
  const [last, setLast] = useState(null);
  const watch = useRef(null);
  const lastSent = useRef(0);

  const stop = () => { if (watch.current != null) navigator.geolocation.clearWatch(watch.current); watch.current = null; setOn(false); };
  useEffect(() => stop, []); // stop on unmount

  const start = () => {
    if (!navigator.geolocation) return toast.error('GPS is not supported on this device');
    const socket = getSocket();
    if (!socket) return toast.error('Not connected, please log in again');
    watch.current = navigator.geolocation.watchPosition(
      (pos) => {
        const now = Date.now();
        if (now - lastSent.current < 4000) return; // throttle to one update / 4s
        lastSent.current = now;
        const { latitude: lat, longitude: lng } = pos.coords;
        socket.emit('partner:location', { orderId, lat, lng }, (res) => { if (res?.ok) setLast(new Date()); else if (res?.message) toast.error(`Location not sent: ${res.message}`); });
      },
      (err) => { toast.error(err.code === 1 ? 'Location permission denied. Enable GPS to share live tracking.' : 'Could not read your location'); stop(); },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 }
    );
    setOn(true);
  };

  return (
    <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm dark:bg-navy-soft">
      <button onClick={on ? stop : start} className={on ? 'btn-danger btn-sm' : 'btn-primary btn-sm'}><Navigation size={14} /> {on ? 'Stop sharing' : 'Share live location'}</button>
      <span className="text-xs text-slate-500">{on ? (last ? `Live • last update ${last.toLocaleTimeString()}` : 'Waiting for GPS fix…') : 'Customers see your live position on the map while sharing.'}</span>
    </div>
  );
}
