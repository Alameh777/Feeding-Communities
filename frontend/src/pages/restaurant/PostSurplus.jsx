import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { surplusApi } from '../../api/endpoints';
import { handleApiError } from '../../utils/formErrors';
import { requestLocation } from '../../utils/location';
import toast from 'react-hot-toast';

const UNITS = ['portions', 'kg', 'liters', 'boxes', 'bags', 'pieces', 'trays'];

export default function PostSurplus() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', quantity: '', unit: 'portions', food_type: '',
    expiry_time: '', pickup_from: '', pickup_until: '',
    is_halal: false, is_vegetarian: false, is_vegan: false,
    allergens: [],
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pickupLoc, setPickupLoc] = useState({ lat: null, lng: null });

  const captureLocation = () => {
    requestLocation((lat, lng) => {
      setPickupLoc({ lat, lng });
      toast.success('Pickup location set!');
    });
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const validate = () => {
    if (!form.title.trim())   { toast.error('Title is required.'); return false; }
    if (!form.quantity)       { toast.error('Quantity is required.'); return false; }
    if (Number(form.quantity) < 0.1) { toast.error('Quantity must be at least 0.1.'); return false; }
    if (!form.expiry_time)    { toast.error('Expiry time is required.'); return false; }
    if (new Date(form.expiry_time) <= new Date()) { toast.error('Expiry time must be in the future.'); return false; }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (Array.isArray(v)) v.forEach(i => fd.append(`${k}[]`, i));
        else if (typeof v === 'boolean') fd.append(k, v ? 1 : 0);
        else if (v !== '') fd.append(k, v);
      });
      if (image) fd.append('image', image);
      if (pickupLoc.lat !== null) {
        fd.append('lat', pickupLoc.lat);
        fd.append('lng', pickupLoc.lng);
      }
      await surplusApi.create(fd);
      toast.success('Surplus food posted successfully!');
      navigate('/restaurant');
    } catch (err) {
      handleApiError(err, 'Failed to post surplus food.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = 'w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gray-50 focus:bg-white transition-all';

  return (
    <div className="max-w-2xl mx-auto fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-5 transition">
        ← Back to Dashboard
      </button>

      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-6 text-white">
          <h1 className="text-xl font-bold">Post Surplus Food</h1>
          <p className="text-green-100 text-sm mt-1">Share food before it goes to waste</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Title & Food Type */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title *</label>
              <input value={form.title} onChange={e => set('title', e.target.value)}
                className={inputClass} placeholder="e.g. Leftover pizza slices" />
            </div>
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Food Type</label>
              <input value={form.food_type} onChange={e => set('food_type', e.target.value)}
                className={inputClass} placeholder="e.g. Cooked meals, Bread..." />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)}
              className={inputClass} rows={2} placeholder="Any extra details about the food..." />
          </div>

          {/* Quantity & Unit */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Quantity *</label>
              <input type="number" value={form.quantity} onChange={e => set('quantity', e.target.value)}
                className={inputClass} placeholder="e.g. 10" min="0.1" step="any" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Unit *</label>
              <select value={form.unit} onChange={e => set('unit', e.target.value)} className={inputClass}>
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          {/* Expiry */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Expiry Time *</label>
            <input type="datetime-local" value={form.expiry_time} onChange={e => set('expiry_time', e.target.value)}
              className={inputClass} />
          </div>

          {/* Pickup window */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Pickup From</label>
              <input type="datetime-local" value={form.pickup_from} onChange={e => set('pickup_from', e.target.value)}
                className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Pickup Until</label>
              <input type="datetime-local" value={form.pickup_until} onChange={e => set('pickup_until', e.target.value)}
                className={inputClass} />
            </div>
          </div>

          {/* Pickup location */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Pickup Location</label>
            <div className="flex items-center gap-3">
              <button type="button" onClick={captureLocation}
                className={`text-sm flex items-center gap-1.5 transition ${pickupLoc.lat ? 'text-green-700 font-semibold' : 'text-green-600 hover:underline'}`}>
                {pickupLoc.lat ? '✅ Location set' : '📍 Use my current location'}
              </button>
              {pickupLoc.lat && (
                <span className="text-xs text-gray-400 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                  {pickupLoc.lat.toFixed(5)}, {pickupLoc.lng.toFixed(5)}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-1">Used to show your restaurant on the map for claimants.</p>
          </div>

          {/* Dietary flags */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Dietary Info</label>
            <div className="flex gap-3 flex-wrap">
              {[['is_halal', '🟢 Halal'], ['is_vegetarian', '🥦 Vegetarian'], ['is_vegan', '🌱 Vegan']].map(([k, l]) => (
                <label key={k} className={`flex items-center gap-2 px-4 py-2 rounded-xl border cursor-pointer transition-all text-sm font-medium ${
                  form[k] ? 'bg-green-50 border-green-400 text-green-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}>
                  <input type="checkbox" checked={form[k]} onChange={e => set(k, e.target.checked)} className="hidden" />
                  {l}
                </label>
              ))}
            </div>
          </div>

          {/* Photo */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Photo</label>
            {imagePreview ? (
              <div className="relative">
                <img src={imagePreview} alt="preview" className="w-full h-40 object-cover rounded-xl" />
                <button type="button" onClick={() => { setImage(null); setImagePreview(null); }}
                  className="absolute top-2 right-2 bg-red-500 text-white w-7 h-7 rounded-full text-sm flex items-center justify-center hover:bg-red-600 transition">
                  ×
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-green-400 hover:bg-green-50 transition-all">
                <span className="text-3xl mb-1">📷</span>
                <span className="text-sm text-gray-500">Click to upload a photo</span>
                <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
              </label>
            )}
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-all hover:scale-[1.01] disabled:opacity-60 disabled:scale-100 shadow-sm">
            {loading ? 'Posting...' : 'Post Surplus Food 🌱'}
          </button>
        </form>
      </div>
    </div>
  );
}
