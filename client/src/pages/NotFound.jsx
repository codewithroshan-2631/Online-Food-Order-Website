import Empty from '../components/Empty';

export default function NotFound() {
  return <div className="container-x py-16"><Empty emoji="🍕" title="404 – This page went out for delivery" text="The page you are looking for doesn't exist or has moved." to="/" cta="Back to home" /></div>;
}
