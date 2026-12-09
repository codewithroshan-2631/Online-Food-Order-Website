import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const LocationContext = createContext();
export const useLocationCity = () => useContext(LocationContext);

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh',
  'Lakshadweep', 'Puducherry',
];
export const isIndianState = (value) => INDIAN_STATES.some((state) => state.toLowerCase() === value?.toLowerCase());
const INDIAN_LOCATIONS = ['Mumbai', 'Kolkata', 'Chennai', ...INDIAN_STATES];

export function LocationProvider({ children }) {
  const [city, setCityState] = useState(() => localStorage.getItem('fh_city') || '');
  const [cities, setCities] = useState(() => [...INDIAN_LOCATIONS].sort((a, b) => a.localeCompare(b)));
  useEffect(() => {
    api.get('/cities').then((r) => {
      const locations = new Map([...INDIAN_LOCATIONS, ...r.data.data].map((name) => [name.toLocaleLowerCase(), name]));
      setCities([...locations.values()].sort((a, b) => a.localeCompare(b)));
    }).catch(() => {});
  }, []);
  const setCity = (c) => { setCityState(c); try { localStorage.setItem('fh_city', c); } catch { /* ignore */ } };
  return <LocationContext.Provider value={{ city, cities, setCity }}>{children}</LocationContext.Provider>;
}
