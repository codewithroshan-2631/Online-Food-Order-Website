import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export const FAQS = [
  ['How do I pay for my order?', 'FoodieHub supports Cash on Delivery only. Pay the delivery partner in cash when your food arrives. The payment status changes to Paid once the order is delivered.'],
  ['Can I order from more than one restaurant at once?', 'Each restaurant order is processed separately, so a cart can contain items from one restaurant only. We will ask before replacing your cart if you add an item from another restaurant.'],
  ['How do I track my order?', 'Open My Orders and select your active order. You will see live status updates, and a live map once the delivery partner starts sharing their GPS location.'],
  ['Why am I not seeing the delivery partner on the map?', 'The map shows the partner only when their device is actively sharing a real GPS location. Until then, we show the latest verified order status.'],
  ['Can I cancel my order?', 'Yes, until the restaurant has marked the food as picked up. Open the order and press Cancel order.'],
  ['How do coupons work?', 'Enter a valid code in your cart. Coupons can have a minimum order value, a maximum discount and an expiry date. Some are valid on your first order only.'],
  ['Who can write reviews?', 'Only customers whose order was delivered can review that restaurant and the dishes they ordered.'],
];

export default function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="section-title">Frequently Asked Questions</h1>
      <div className="mt-6 space-y-3">
        {FAQS.map(([q, a], i) => (
          <div key={q} className="card">
            <button className="flex w-full items-center justify-between gap-4 p-4 text-left font-semibold" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>{q}<ChevronDown size={18} className={`shrink-0 transition ${open === i ? 'rotate-180' : ''}`} /></button>
            {open === i && <p className="px-4 pb-4 text-sm text-slate-600 dark:text-slate-300">{a}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
