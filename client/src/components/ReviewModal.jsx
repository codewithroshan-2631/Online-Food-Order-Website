import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import Modal from './Modal';
import { StarInput } from './Stars';

function ReviewRow({ label, order, foodId, done, onDone }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!rating) return toast.error('Please choose a star rating');
    const fd = new FormData();
    fd.append('orderId', order._id); fd.append('rating', rating); fd.append('comment', comment);
    if (foodId) fd.append('foodId', foodId);
    files.slice(0, 3).forEach((f) => fd.append('images', f));
    setBusy(true);
    try { await api.post('/reviews', fd); toast.success('Thanks for your review!'); onDone(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  if (done) return <div className="rounded-xl bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-300">✓ You reviewed <b>{label}</b></div>;
  return (
    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
      <p className="mb-2 font-semibold">{label}</p>
      <StarInput value={rating} onChange={setRating} />
      <textarea className="input mt-3" rows={2} maxLength={600} placeholder="Share your experience (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <input type="file" accept="image/*" multiple className="text-xs" onChange={(e) => setFiles([...e.target.files])} />
        <button className="btn-primary btn-sm" disabled={busy} onClick={submit}>Submit</button>
      </div>
    </div>
  );
}

export default function ReviewModal({ order, open, onClose, onChanged }) {
  if (!order) return null;
  return (
    <Modal open={open} onClose={onClose} title={`Rate order #${order.orderId}`}>
      <div className="space-y-3">
        <ReviewRow label={order.restaurant?.name || 'Restaurant'} order={order} done={order.reviewed?.restaurant} onDone={onChanged} />
        {order.items.map((i) => <ReviewRow key={i.food} label={i.name} foodId={i.food} order={order} done={order.reviewed?.foods?.includes(i.food)} onDone={onChanged} />)}
      </div>
    </Modal>
  );
}
