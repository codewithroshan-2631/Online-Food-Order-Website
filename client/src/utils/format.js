export const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export const FLOW = ['placed', 'confirmed', 'preparing', 'ready', 'assigned', 'picked_up', 'out_for_delivery', 'delivered'];

export const STATUS_LABEL = {
  placed: 'Order Placed', confirmed: 'Order Confirmed', preparing: 'Preparing Food', ready: 'Food Ready',
  assigned: 'Delivery Partner Assigned', picked_up: 'Picked Up', out_for_delivery: 'Out for Delivery', delivered: 'Delivered',
  cancelled: 'Cancelled', rejected: 'Rejected',
};

export const STATUS_COLOR = {
  placed: 'bg-blue-100 text-blue-700', confirmed: 'bg-indigo-100 text-indigo-700', preparing: 'bg-amber-100 text-amber-700',
  ready: 'bg-lime-100 text-lime-700', assigned: 'bg-purple-100 text-purple-700', picked_up: 'bg-cyan-100 text-cyan-700',
  out_for_delivery: 'bg-orange-100 text-orange-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700', rejected: 'bg-red-100 text-red-700',
};

export const fmtDate = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const fmtTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

export const FALLBACK_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#FFF1EA"/><text x="200" y="165" font-size="72" text-anchor="middle">🍽️</text></svg>`);

export const isRestaurantOpen = (r) => (r?.isAvailable !== undefined ? r.isAvailable : true);

export const roleHome = (role) => ({ admin: '/admin', restaurant: '/restaurant', delivery: '/delivery' }[role] || '/');
