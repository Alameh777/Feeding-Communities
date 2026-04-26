import { useState } from 'react';
import { authApi } from '../api/endpoints';
import useAuthStore from '../store/authStore';
import { handleApiError } from '../utils/formErrors';
import { requestLocation } from '../utils/location';
import toast from 'react-hot-toast';

const DIETARY_OPTIONS = ['halal', 'vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'nut-free'];
const CULTURAL_OPTIONS = ['Lebanese', 'Syrian', 'Iraqi', 'Egyptian', 'Turkish', 'Indian', 'Mediterranean', 'International'];

const ROLE_COLOR = {
  admin:      'bg-purple-100 text-purple-700',
  restaurant: 'bg-orange-100 text-orange-700',
  ngo:        'bg-blue-100 text-blue-700',
  user:       'bg-green-100 text-green-700',
};

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name:                 user?.name || '',
    phone:                user?.phone || '',
    address:              user?.address || '',
    lat:                  user?.lat  || null,
    lng:                  user?.lng  || null,
    dietary_preferences:  Array.isArray(user?.dietary_preferences)  ? user.dietary_preferences  : [],
    cultural_preferences: Array.isArray(user?.cultural_preferences) ? user.cultural_preferences : [],
  });

  const getLocation = () => {
    requestLocation((lat, lng) => {
      setForm(f => ({ ...f, lat, lng }));
      toast.success('Location updated!');
    });
  };

  const togglePref = (key, value) => {
    setForm(f => ({
      ...f,
      [key]: f[key].includes(value)
        ? f[key].filter(v => v !== value)
        : [...f[key], value],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name is required.'); return; }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      if (form.phone)   fd.append('phone', form.phone);
      if (form.address) fd.append('address', form.address);
      if (form.lat !== null) fd.append('lat', form.lat);
      if (form.lng !== null) fd.append('lng', form.lng);
      form.dietary_preferences.forEach(p  => fd.append('dietary_preferences[]', p));
      form.cultural_preferences.forEach(p => fd.append('cultural_preferences[]', p));

      const res = await authApi.updateProfile(fd);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      handleApiError(err, 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const avatarLetter = user?.name?.[0]?.toUpperCase() || '?';
  const roleClass = ROLE_COLOR[user?.role] || 'bg-gray-100 text-gray-700';

  return (
    <div className="max-w-2xl mx-auto space-y-5 fade-in">
      <div>
        <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">Account</p>
        <h1 className="text-2xl font-bold text-gray-900">Edit Profile</h1>
      </div>

      {/* Avatar card */}
      <div className="bg-white rounded-2xl border p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
          {avatarLetter}
        </div>
        <div>
          <p className="font-bold text-gray-900 text-lg leading-tight">{user?.name}</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <span className={`mt-1.5 inline-block text-xs px-2.5 py-1 rounded-full font-semibold capitalize ${roleClass}`}>
            {user?.role}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Basic Info */}
        <div className="bg-white rounded-2xl border p-6 space-y-4">
          <h2 className="font-semibold text-gray-800 text-base">Basic Info</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Your full name" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              type="tel"
              className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="+961 xx xxx xxx" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
              className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Your address" />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button type="button" onClick={getLocation}
              className={`text-sm flex items-center gap-1.5 transition ${form.lat ? 'text-green-700 font-semibold' : 'text-green-600 hover:underline'}`}>
              {form.lat ? '✅ Location set' : '📍 Update my location'}
            </button>
            {form.lat && (
              <span className="text-xs text-gray-400 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                {Number(form.lat).toFixed(5)}, {Number(form.lng).toFixed(5)}
              </span>
            )}
          </div>
        </div>

        {/* Food Preferences */}
        <div className="bg-white rounded-2xl border p-6 space-y-4">
          <h2 className="font-semibold text-gray-800 text-base">Food Preferences</h2>
          <p className="text-xs text-gray-400 -mt-2">Used to personalise food recommendations and recipes.</p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Dietary Preferences</label>
            <div className="flex flex-wrap gap-2">
              {DIETARY_OPTIONS.map(opt => (
                <button key={opt} type="button" onClick={() => togglePref('dietary_preferences', opt)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium capitalize transition ${
                    form.dietary_preferences.includes(opt)
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}>
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Cultural Preferences</label>
            <div className="flex flex-wrap gap-2">
              {CULTURAL_OPTIONS.map(opt => (
                <button key={opt} type="button" onClick={() => togglePref('cultural_preferences', opt)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
                    form.cultural_preferences.includes(opt)
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving}
          className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-green-700 transition disabled:opacity-60">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
