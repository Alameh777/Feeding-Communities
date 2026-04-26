import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/endpoints';
import { handleApiError } from '../../utils/formErrors';
import { requestLocation } from '../../utils/location';
import toast from 'react-hot-toast';

const ROLES = [
  { value: 'user', label: 'Individual / Family', icon: '👤', desc: 'Find food and discover recipes' },
  { value: 'ngo', label: 'NGO / Volunteer Org', icon: '🤝', desc: 'Collect surplus for communities' },
  { value: 'restaurant', label: 'Restaurant / Bakery', icon: '🍽️', desc: 'Share surplus food' },
];

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="text-red-500 text-xs mt-1">{msg}</p>;
}

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    role: '', name: '', email: '', password: '', password_confirmation: '',
    phone: '', address: '', lat: null, lng: null,
    restaurant_name: '', restaurant_type: 'restaurant',
    ngo_name: '', registration_number: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: '' }));
  };

  const getLocation = () => {
    requestLocation((lat, lng) => { set('lat', lat); set('lng', lng); toast.success('Location captured!'); });
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters.';

    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address.';

    if (!form.password) e.password = 'Password is required.';
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters.';

    if (!form.password_confirmation) e.password_confirmation = 'Please confirm your password.';
    else if (form.password !== form.password_confirmation) e.password_confirmation = 'Passwords do not match.';

    if (form.role === 'restaurant' && !form.restaurant_name.trim())
      e.restaurant_name = 'Restaurant name is required.';

    if (form.role === 'ngo' && !form.ngo_name.trim())
      e.ngo_name = 'NGO name is required.';

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = { ...form };
      if (!payload.lat) payload.lat = null;
      if (!payload.lng) payload.lng = null;
      const res = await authApi.register(payload);
      toast.success(res.data.message);
      navigate('/login');
    } catch (err) {
      handleApiError(err, 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full border rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-green-500 ${errors[field] ? 'border-red-400' : 'border-gray-300'}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🌱</div>
          <h1 className="text-2xl font-bold text-gray-800">Join Feeding Communities</h1>
        </div>

        {step === 1 && (
          <div>
            <p className="text-center text-gray-600 mb-4">I am a...</p>
            <div className="grid gap-3">
              {ROLES.map(r => (
                <button key={r.value} onClick={() => { set('role', r.value); setStep(2); }}
                  className="flex items-center gap-4 p-4 border-2 rounded-xl hover:border-green-500 hover:bg-green-50 transition text-left">
                  <span className="text-3xl">{r.icon}</span>
                  <div>
                    <p className="font-semibold text-gray-800">{r.label}</p>
                    <p className="text-sm text-gray-500">{r.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Full Name *</label>
                <input value={form.name} onChange={e => set('name', e.target.value)}
                  className={inputClass('name')} placeholder="Your name" />
                <FieldError msg={errors.name} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Phone</label>
                <input value={form.phone} onChange={e => set('phone', e.target.value)}
                  className={inputClass('phone')} placeholder="+213..." />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Email *</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                className={inputClass('email')} placeholder="you@email.com" />
              <FieldError msg={errors.email} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Password *</label>
                <input type="password" value={form.password} onChange={e => set('password', e.target.value)}
                  className={inputClass('password')} placeholder="min. 8 characters" />
                <FieldError msg={errors.password} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Confirm *</label>
                <input type="password" value={form.password_confirmation} onChange={e => set('password_confirmation', e.target.value)}
                  className={inputClass('password_confirmation')} placeholder="repeat password" />
                <FieldError msg={errors.password_confirmation} />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Address</label>
              <input value={form.address} onChange={e => set('address', e.target.value)}
                className={inputClass('address')} placeholder="Your address" />
            </div>

            <div className="flex items-center gap-3">
              <button type="button" onClick={getLocation}
                className={`text-sm flex items-center gap-1 transition ${form.lat ? 'text-green-700 font-semibold' : 'text-green-600 hover:underline'}`}>
                {form.lat ? '✅ Location set' : '📍 Use my current location'}
              </button>
              {form.lat && (
                <span className="text-xs text-gray-400 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                  {form.lat.toFixed(5)}, {form.lng.toFixed(5)}
                </span>
              )}
            </div>

            {form.role === 'restaurant' && (
              <div className="grid grid-cols-2 gap-3 border-t pt-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Restaurant Name *</label>
                  <input value={form.restaurant_name} onChange={e => set('restaurant_name', e.target.value)}
                    className={inputClass('restaurant_name')} placeholder="Restaurant name" />
                  <FieldError msg={errors.restaurant_name} />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Type</label>
                  <select value={form.restaurant_type} onChange={e => set('restaurant_type', e.target.value)}
                    className={inputClass('restaurant_type')}>
                    <option value="restaurant">Restaurant</option>
                    <option value="bakery">Bakery</option>
                    <option value="supermarket">Supermarket</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            )}

            {form.role === 'ngo' && (
              <div className="grid grid-cols-2 gap-3 border-t pt-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">NGO Name *</label>
                  <input value={form.ngo_name} onChange={e => set('ngo_name', e.target.value)}
                    className={inputClass('ngo_name')} placeholder="Organization name" />
                  <FieldError msg={errors.ngo_name} />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Reg. Number</label>
                  <input value={form.registration_number} onChange={e => set('registration_number', e.target.value)}
                    className={inputClass('registration_number')} placeholder="Optional" />
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setStep(1)}
                className="flex-1 border border-gray-300 rounded-lg py-2.5 text-gray-600 hover:bg-gray-50 transition">
                Back
              </button>
              <button type="submit" disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-60">
                {loading ? 'Creating...' : 'Create Account'}
              </button>
            </div>
          </form>
        )}

        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-green-600 font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
