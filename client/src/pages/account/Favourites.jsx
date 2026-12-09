import { useEffect, useState } from 'react';
import api from '../../services/api';
import FoodCard from '../../components/FoodCard';
import RestaurantCard from '../../components/RestaurantCard';
import Empty from '../../components/Empty';
import { PageLoader } from '../../components/Skeleton';
import { useFavourites } from '../../context/FavouriteContext';

export default function Favourites() {
  const [d, setD] = useState(null);
  const { foods, restaurants } = useFavourites(); // re-fetch when hearts change
  useEffect(() => { api.get('/favourites').then((r) => setD(r.data)); }, [foods, restaurants]);
  if (!d) return <PageLoader />;
  return (
    <div>
      <h1 className="text-xl font-bold">Favourite Foods</h1>
      {!d.foods.length ? <Empty emoji="❤️" title="No favourite dishes yet" text="Tap the heart on any dish to save it." to="/menu" cta="Browse menu" /> : <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{d.foods.map((f) => <FoodCard key={f._id} food={f} />)}</div>}
      <h2 className="mt-10 text-xl font-bold">Favourite Restaurants</h2>
      {!d.restaurants.length ? <p className="mt-3 text-sm text-slate-500">No favourite restaurants yet.</p> : <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{d.restaurants.map((r) => <RestaurantCard key={r._id} r={r} />)}</div>}
    </div>
  );
}
