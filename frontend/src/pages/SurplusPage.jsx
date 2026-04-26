import { useState, useEffect } from 'react';
import { surplusApi } from '../api/endpoints';
import SurplusMap from '../components/map/SurplusMap';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function SurplusPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');
  const [userLoc, setUserLoc] = useState(null);
  const [filters, setFilters] = useState({ is_halal: false, is_vegetarian: false, is_vegan: false, food_type: '' });

  useEffect(() => {
    load(filters, null);
    navigator.geolocation?.getCurrentPosition(
      pos => setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {}
    );
  }, []);

  const load = async (f = filters, loc = userLoc) => {
    setLoading(true);
    try {
      const params = {};
      if (f.food_type)     params.food_type     = f.food_type;
      if (f.is_halal)      params.is_halal      = true;
      if (f.is_vegetarian) params.is_vegetarian = true;
      if (f.is_vegan)      params.is_vegan      = true;
      if (loc) { params.lat = loc.lat; params.lng = loc.lng; }
      const res = await surplusApi.getAll(params);
      setItems(res.data.data || res.data);
    } catch {
      toast.error('Failed to load surplus food.');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => load(filters, userLoc);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Available Food Near You</h1>
          <p className="text-gray-500 text-sm">Real-time surplus food from local restaurants</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setView('list')} className={`px-3 py-1.5 rounded-lg text-sm font-medium ${view === 'list' ? 'bg-green-600 text-white' : 'border border-gray-300 text-gray-600'}`}>List</button>
          <button onClick={() => setView('map')} className={`px-3 py-1.5 rounded-lg text-sm font-medium ${view === 'map' ? 'bg-green-600 text-white' : 'border border-gray-300 text-gray-600'}`}>Map</button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-4 mb-6 flex flex-wrap gap-4 items-end">
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={filters.is_halal} onChange={e => setFilters({...filters, is_halal: e.target.checked})} className="accent-green-600" />
          Halal
        </label>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={filters.is_vegetarian} onChange={e => setFilters({...filters, is_vegetarian: e.target.checked})} className="accent-green-600" />
          Vegetarian
        </label>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={filters.is_vegan} onChange={e => setFilters({...filters, is_vegan: e.target.checked})} className="accent-green-600" />
          Vegan
        </label>
        <input value={filters.food_type} onChange={e => setFilters({...filters, food_type: e.target.value})}
          className="border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Food type..." />
        <button onClick={applyFilters} className="bg-green-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-green-700">Apply</button>
      </div>

      {view === 'map' ? (
        <SurplusMap items={items} userLocation={userLoc} center={userLoc ? [userLoc.lat, userLoc.lng] : undefined} />
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="bg-gray-100 rounded-xl h-48 animate-pulse" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-6xl mb-4">🍽️</div>
          <p className="text-lg">No surplus food available right now.</p>
          <p className="text-sm mt-1">Check back soon or enable notifications!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(item => (
            <Link key={item.id} to={`/surplus/${item.id}`}
              className="bg-white rounded-xl shadow-sm border hover:shadow-md transition overflow-hidden group">
              {item.image ? (
                <img src={`http://localhost:8000/storage/${item.image}`} alt={item.title} className="w-full h-40 object-cover group-hover:scale-105 transition" />
              ) : (
                <div className="w-full h-40 bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center text-4xl">🥗</div>
              )}
              <div className="p-4">
                <h3 className="font-bold text-gray-800 truncate">{item.title}</h3>
                <p className="text-sm text-gray-500">{item.restaurant?.name}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-green-600 font-medium text-sm">{item.quantity} {item.unit}</span>
                  <span className="text-xs text-red-500">Expires {format(new Date(item.expiry_time), 'HH:mm, MMM d')}</span>
                </div>
                <div className="flex gap-1 mt-2 flex-wrap">
                  {item.is_halal && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Halal</span>}
                  {item.is_vegetarian && <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">Vegetarian</span>}
                  {item.is_vegan && <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full">Vegan</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
