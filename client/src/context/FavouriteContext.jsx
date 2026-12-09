import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { useAuth } from './AuthContext';

const FavContext = createContext();
export const useFavourites = () => useContext(FavContext);

export function FavouriteProvider({ children }) {
  const { user } = useAuth();
  const [foods, setFoods] = useState(new Set());
  const [restaurants, setRestaurants] = useState(new Set());

  useEffect(() => {
    if (user?.role !== 'user') { setFoods(new Set()); setRestaurants(new Set()); return; }
    api.get('/favourites').then((r) => {
      setFoods(new Set(r.data.foods.map((f) => f._id)));
      setRestaurants(new Set(r.data.restaurants.map((x) => x._id)));
    }).catch(() => {});
  }, [user]);

  const toggle = useCallback(async (type, id) => {
    if (user?.role !== 'user') return toast('Log in with a customer account to save favourites', { icon: '❤️' });
    try {
      const { data } = await api.post('/favourites/toggle', { type, id });
      const setter = type === 'food' ? setFoods : setRestaurants;
      setter((prev) => { const n = new Set(prev); data.favourited ? n.add(id) : n.delete(id); return n; });
      toast.success(data.favourited ? 'Added to favourites' : 'Removed from favourites');
    } catch (e) { toast.error(errMsg(e)); }
  }, [user]);

  return <FavContext.Provider value={{ foods, restaurants, toggle }}>{children}</FavContext.Provider>;
}
