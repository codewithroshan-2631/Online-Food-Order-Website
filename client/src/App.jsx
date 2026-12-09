import { Route, Routes } from 'react-router-dom';
import { BarChart3, Bike, ClipboardList, FileText, History, LayoutDashboard, LifeBuoy, MessageSquare, Package, Store, Tag, Users, UtensilsCrossed, Wallet, Layers } from 'lucide-react';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AccountLayout from './layouts/AccountLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import Home from './pages/Home';
import Restaurants from './pages/Restaurants';
import RestaurantDetail from './pages/RestaurantDetail';
import Menu from './pages/Menu';
import FoodDetail from './pages/FoodDetail';
import Offers from './pages/Offers';
import About from './pages/About';
import Contact from './pages/Contact';
import FAQ from './pages/FAQ';
import Help from './pages/Help';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import TrackOrder from './pages/TrackOrder';
import Profile from './pages/account/Profile';
import Orders from './pages/account/Orders';
import Addresses from './pages/account/Addresses';
import Favourites from './pages/account/Favourites';
import Notifications from './pages/account/Notifications';
import Settings from './pages/account/Settings';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrders from './pages/admin/AdminOrders';
import AdminPartners from './pages/admin/AdminPartners';
import AdminReports from './pages/admin/AdminReports';
import { AdminCategories, AdminCoupons, AdminFoods, AdminRestaurants, AdminReviews, AdminSupport, AdminUsers } from './pages/admin/AdminResources';
import OwnerOverview from './pages/owner/OwnerOverview';
import OwnerProfile from './pages/owner/OwnerProfile';
import OwnerMenu from './pages/owner/OwnerMenu';
import OwnerOrders from './pages/owner/OwnerOrders';
import DeliveryOrders from './pages/delivery/DeliveryOrders';
import DeliveryHistory from './pages/delivery/DeliveryHistory';
import DeliveryEarnings from './pages/delivery/DeliveryEarnings';

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }, { to: '/admin/orders', label: 'Orders', icon: Package }, { to: '/admin/restaurants', label: 'Restaurants', icon: Store },
  { to: '/admin/foods', label: 'Food Items', icon: UtensilsCrossed }, { to: '/admin/categories', label: 'Categories', icon: Layers }, { to: '/admin/coupons', label: 'Coupons', icon: Tag },
  { to: '/admin/users', label: 'Users', icon: Users }, { to: '/admin/partners', label: 'Delivery Partners', icon: Bike }, { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
  { to: '/admin/support', label: 'Support', icon: LifeBuoy }, { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
];
const ownerLinks = [{ to: '/restaurant', label: 'Overview', icon: LayoutDashboard, end: true }, { to: '/restaurant/orders', label: 'Orders', icon: Package }, { to: '/restaurant/menu', label: 'Menu', icon: UtensilsCrossed }, { to: '/restaurant/profile', label: 'Restaurant Profile', icon: Store }];
const deliveryLinks = [{ to: '/delivery', label: 'My Deliveries', icon: ClipboardList, end: true }, { to: '/delivery/history', label: 'History', icon: History }, { to: '/delivery/earnings', label: 'Earnings', icon: Wallet }];

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="restaurants" element={<Restaurants />} />
        <Route path="restaurants/:id" element={<RestaurantDetail />} />
        <Route path="menu" element={<Menu />} />
        <Route path="food/:id" element={<FoodDetail />} />
        <Route path="offers" element={<Offers />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="faq" element={<FAQ />} />
        <Route path="help" element={<Help />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password/:token" element={<ResetPassword />} />
        <Route path="verify-email/:token" element={<VerifyEmail />} />
        <Route path="cart" element={<Cart />} />

        <Route element={<ProtectedRoute roles={['user']} />}>
          <Route path="checkout" element={<Checkout />} />
          <Route path="order-success/:id" element={<OrderSuccess />} />
          <Route path="account" element={<AccountLayout />}>
            <Route index element={<Profile />} /><Route path="orders" element={<Orders />} /><Route path="addresses" element={<Addresses />} />
            <Route path="favourites" element={<Favourites />} /><Route path="notifications" element={<Notifications />} /><Route path="settings" element={<Settings />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute roles={['user']} />}><Route path="orders/:id" element={<TrackOrder />} /></Route>
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<ProtectedRoute roles={['admin']} />}>
        <Route path="admin" element={<DashboardLayout title="Admin Panel" links={adminLinks} />}>
          <Route index element={<AdminDashboard />} /><Route path="orders" element={<AdminOrders />} /><Route path="restaurants" element={<AdminRestaurants />} />
          <Route path="foods" element={<AdminFoods />} /><Route path="categories" element={<AdminCategories />} /><Route path="coupons" element={<AdminCoupons />} />
          <Route path="users" element={<AdminUsers />} /><Route path="partners" element={<AdminPartners />} /><Route path="reviews" element={<AdminReviews />} />
          <Route path="support" element={<AdminSupport />} /><Route path="reports" element={<AdminReports />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute roles={['restaurant']} />}>
        <Route path="restaurant" element={<DashboardLayout title="Restaurant Dashboard" links={ownerLinks} />}>
          <Route index element={<OwnerOverview />} /><Route path="orders" element={<OwnerOrders />} /><Route path="menu" element={<OwnerMenu />} /><Route path="profile" element={<OwnerProfile />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute roles={['delivery']} />}>
        <Route path="delivery" element={<DashboardLayout title="Delivery Partner" links={deliveryLinks} />}>
          <Route index element={<DeliveryOrders />} /><Route path="history" element={<DeliveryHistory />} /><Route path="earnings" element={<DeliveryEarnings />} />
        </Route>
      </Route>
    </Routes>
  );
}
