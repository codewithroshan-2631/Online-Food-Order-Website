import { useMemo } from 'react';
import ResourceManager from '../../components/ResourceManager';
import { fmtDate, money } from '../../utils/format';

const Yes = (v) => <span className={`badge ${v ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{v ? 'Yes' : 'No'}</span>;

export const AdminUsers = () => (
  <ResourceManager title="Users" base="/admin/users" noun="user"
    columns={[{ label: 'Name', key: 'name' }, { label: 'Email', key: 'email' }, { label: 'Phone', key: 'phone' }, { label: 'Role', key: 'role' }, { label: 'Blocked', render: (r) => Yes(r.isBlocked) }, { label: 'Joined', render: (r) => fmtDate(r.createdAt) }]}
    fields={[{ name: 'name', label: 'Name', required: true }, { name: 'email', label: 'Email', type: 'email', required: true }, { name: 'phone', label: 'Mobile', required: true }, { name: 'password', label: 'Password', type: 'password', required: true, help: 'Leave blank when editing to keep the current one' },
      { name: 'role', label: 'Role', type: 'select', required: true, options: ['user', 'restaurant', 'delivery', 'admin'], default: 'user' }, { name: 'isBlocked', label: 'Blocked', type: 'checkbox', help: 'Block this user from logging in', default: false }]} />
);

export function AdminRestaurants() {
  const fields = useMemo(() => [
    { name: 'name', label: 'Restaurant name', required: true }, { name: 'owner', label: 'Owner (restaurant-role user)', type: 'select', required: true, optionsFrom: { url: '/admin/users?role=restaurant', label: 'name' } },
    { name: 'cuisine', label: 'Cuisine types', type: 'tags', help: 'Comma separated, e.g. Pizza, Italian' }, { name: 'description', label: 'Description', type: 'textarea' },
    { name: 'logo', label: 'Logo', type: 'image' }, { name: 'coverImage', label: 'Cover image', type: 'image' },
    { name: 'deliveryTime', label: 'Delivery time (min)', type: 'number' }, { name: 'minOrder', label: 'Minimum order (₹)', type: 'number' },
    { name: 'deliveryCharge', label: 'Delivery charge (₹)', type: 'number' }, { name: 'packagingCharge', label: 'Packaging charge (₹)', type: 'number' },
    { name: 'address', label: 'Address', required: true }, { name: 'city', label: 'City' }, { name: 'openTime', label: 'Opens at', type: 'time' }, { name: 'closeTime', label: 'Closes at', type: 'time' },
    { name: 'isActive', label: 'Active', type: 'checkbox', help: 'Visible to customers' },
  ], []);
  return <ResourceManager title="Restaurants" base="/admin/restaurants" noun="restaurant" fields={fields}
    columns={[{ label: 'Logo', key: 'logo', image: true }, { label: 'Name', key: 'name' }, { label: 'Owner', render: (r) => r.owner?.name }, { label: 'Rating', key: 'rating' }, { label: 'Delivery charge', render: (r) => money(r.deliveryCharge) }, { label: 'Active', render: (r) => Yes(r.isActive) }]} />;
}

export const AdminCategories = () => (
  <ResourceManager title="Food Categories" base="/admin/categories" noun="category"
    columns={[{ label: 'Image', key: 'image', image: true }, { label: 'Name', key: 'name' }, { label: 'Slug', key: 'slug' }, { label: 'Active', render: (r) => Yes(r.isActive) }]}
    fields={[{ name: 'name', label: 'Name', required: true }, { name: 'order', label: 'Display order', type: 'number' }, { name: 'image', label: 'Image', type: 'image' }, { name: 'isActive', label: 'Active', type: 'checkbox' }]} />
);

export const foodFields = (restaurantField) => [
  ...(restaurantField ? [{ name: 'restaurant', label: 'Restaurant', type: 'select', required: true, optionsFrom: { url: '/admin/restaurants', label: 'name' } }] : []),
  { name: 'name', label: 'Food name', required: true },
  { name: 'category', label: 'Category', type: 'select', required: true, optionsFrom: { url: '/categories', label: 'name' } },
  { name: 'menuSection', label: 'Menu section', help: 'Group heading in the restaurant menu, e.g. Starters' },
  { name: 'price', label: 'Price (₹)', type: 'number', required: true }, { name: 'discountPrice', label: 'Discounted price (₹)', type: 'number', help: 'Leave empty for no discount' },
  { name: 'prepTime', label: 'Preparation time (min)', type: 'number' }, { name: 'description', label: 'Description', type: 'textarea' }, { name: 'image', label: 'Food photo', type: 'image' },
  { name: 'isVeg', label: 'Vegetarian', type: 'checkbox', help: 'Veg (uncheck for non-veg)' }, { name: 'isBestseller', label: 'Bestseller', type: 'checkbox', default: false }, { name: 'isAvailable', label: 'Available', type: 'checkbox' },
];
export const foodColumns = (withRestaurant) => [
  { label: 'Photo', key: 'image', image: true }, { label: 'Name', key: 'name' }, ...(withRestaurant ? [{ label: 'Restaurant', render: (r) => r.restaurant?.name }] : []),
  { label: 'Category', render: (r) => r.category?.name }, { label: 'Price', render: (r) => (r.discountPrice != null ? <span>{money(r.discountPrice)} <s className="text-slate-400">{money(r.price)}</s></span> : money(r.price)) }, { label: 'Available', render: (r) => Yes(r.isAvailable) },
];
const adminFoodFields = foodFields(true);
const adminFoodCols = foodColumns(true);
export const AdminFoods = () => <ResourceManager title="Food Items" base="/admin/foods" noun="food item" fields={adminFoodFields} columns={adminFoodCols} />;

export const AdminCoupons = () => (
  <ResourceManager title="Coupons" base="/admin/coupons" noun="coupon"
    columns={[{ label: 'Code', render: (r) => <b>{r.code}</b> }, { label: 'Discount', render: (r) => (r.type === 'percent' ? `${r.value}%` : money(r.value)) }, { label: 'Min order', render: (r) => money(r.minOrder) }, { label: 'Used', render: (r) => `${r.usedCount}${r.usageLimit ? `/${r.usageLimit}` : ''}` }, { label: 'Expires', render: (r) => fmtDate(r.expiresAt) }, { label: 'Active', render: (r) => Yes(r.isActive) }]}
    fields={[{ name: 'code', label: 'Code', required: true }, { name: 'title', label: 'Title' }, { name: 'type', label: 'Type', type: 'select', required: true, options: [{ value: 'percent', label: 'Percentage' }, { value: 'fixed', label: 'Fixed amount' }] },
      { name: 'value', label: 'Value (% or ₹)', type: 'number', required: true }, { name: 'minOrder', label: 'Minimum order (₹)', type: 'number' }, { name: 'maxDiscount', label: 'Max discount (₹, 0 = none)', type: 'number' },
      { name: 'usageLimit', label: 'Usage limit (0 = unlimited)', type: 'number' }, { name: 'expiresAt', label: 'Expires at', type: 'datetime', required: true }, { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'banner', label: 'Promo banner', type: 'image' }, { name: 'firstOrderOnly', label: 'First order only', type: 'checkbox', default: false }, { name: 'isActive', label: 'Active', type: 'checkbox' }]} />
);

export const AdminReviews = () => (
  <ResourceManager title="Reviews" base="/admin/reviews" noun="review" canCreate={false} canEdit={false}
    columns={[{ label: 'User', render: (r) => r.user?.name }, { label: 'Restaurant', render: (r) => r.restaurant?.name }, { label: 'Dish', render: (r) => r.food?.name || '—' }, { label: 'Rating', render: (r) => `${r.rating} ★` }, { label: 'Comment', render: (r) => <span className="line-clamp-2 max-w-xs">{r.comment}</span> }]} fields={[]} />
);

export const AdminSupport = () => (
  <ResourceManager title="Support & Feedback" base="/admin/support" noun="ticket" canCreate={false}
    columns={[{ label: 'Type', key: 'type' }, { label: 'From', render: (r) => `${r.name} (${r.email})` }, { label: 'Order', key: 'orderId' }, { label: 'Message', render: (r) => <span className="line-clamp-2 max-w-sm">{r.subject ? `${r.subject}: ` : ''}{r.message}</span> }, { label: 'Status', key: 'status' }]}
    fields={[{ name: 'status', label: 'Status', type: 'select', options: ['open', 'resolved'] }]} />
);
