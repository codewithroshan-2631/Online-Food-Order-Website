import { Link } from 'react-router-dom';
import { SupportForm } from './Contact';

export default function Help() {
  return (
    <div className="container-x py-10">
      <h1 className="section-title">Help &amp; Support</h1>
      <p className="mt-1 text-sm text-slate-500">Having trouble with an order? Tell us, and we will look into it. Also see our <Link className="text-brand underline" to="/faq">FAQ</Link>.</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <SupportForm type="order" title="Order-related support" withOrder />
        <SupportForm type="feedback" title="Customer feedback" withRating />
      </div>
    </div>
  );
}
