import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import useAuthStore from '../../store/authStore';
import { authApi, notificationApi } from '../../api/endpoints';
import { initEcho, disconnectEcho } from '../../echo';
import toast from 'react-hot-toast';
import { FiBell, FiMenu, FiX, FiLogOut, FiUser } from 'react-icons/fi';

const ROLE_NAV = {
  restaurant: [
    { to: '/restaurant',              label: 'Dashboard'   },
    { to: '/restaurant/post-surplus', label: '+ Post Food' },
    { to: '/community',               label: 'Community'   },
  ],
  ngo: [
    { to: '/ngo',         label: 'Dashboard'   },
    { to: '/surplus',     label: 'Browse Food' },
    { to: '/ngo/history', label: 'History'     },
    { to: '/community',   label: 'Community'   },
  ],
  user: [
    { to: '/dashboard', label: 'Dashboard'   },
    { to: '/surplus',   label: 'Browse Food' },
    { to: '/fridge',    label: 'Fridge AI'   },
    { to: '/recipes',   label: 'Recipes'     },
    { to: '/community', label: 'Community'   },
  ],
  admin: [
    { to: '/admin',           label: 'Dashboard' },
    { to: '/admin/users',     label: 'Users'     },
    { to: '/admin/surplus',   label: 'Surplus'   },
    { to: '/admin/community', label: 'Community' },
  ],
};

const PUBLIC_NAV = [
  { to: '/surplus',   label: 'Browse Food' },
  { to: '/recipes',   label: 'Recipes'     },
  { to: '/community', label: 'Community'   },
];

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (user) {
      notificationApi.unreadCount().then(r => setUnread(r.data.count || 0)).catch(() => {});
    }
  }, [user, location.pathname]);

  useEffect(() => {
    if (!user) { disconnectEcho(); return; }
    const token = localStorage.getItem('token');
    if (!token) return;
    const echo = initEcho(token);
    echo.private(`user.${user.id}`)
      .listen('.notification.new', () => {
        setUnread(n => n + 1);
        toast('You have a new notification', { icon: '🔔' });
      });
    return () => { disconnectEcho(); };
  }, [user?.id]);

  useEffect(() => {
    if (location.pathname === '/notifications') setUnread(0);
  }, [location.pathname]);

  const handleLogout = async () => {
    try { await authApi.logout(); } catch {}
    logout();
    navigate('/login');
    toast.success('Logged out.');
  };

  const navLinks = user ? (ROLE_NAV[user.role] || PUBLIC_NAV) : PUBLIC_NAV;
  const isActive = (to) => location.pathname === to || location.pathname.startsWith(to + '/');

  return (
    <nav className="bg-white border-b sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between" style={{ height: '60px' }}>
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-green-700 hover:text-green-800 transition flex-shrink-0">
          <span className="text-2xl">🌱</span>
          <span className="hidden sm:block">Feeding Communities</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-0.5">
          {navLinks.map(link => (
            <Link key={link.to} to={link.to}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive(link.to)
                  ? 'bg-green-100 text-green-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}>
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-1.5">
          {user ? (
            <>
              {/* Role badge */}
              <span className={`hidden sm:block text-xs px-2.5 py-1 rounded-full font-semibold capitalize ${
                user.role === 'admin'      ? 'bg-purple-100 text-purple-700' :
                user.role === 'restaurant' ? 'bg-orange-100 text-orange-700' :
                user.role === 'ngo'        ? 'bg-blue-100 text-blue-700'     :
                'bg-green-100 text-green-700'
              }`}>{user.role}</span>

              {/* Notifications */}
              <Link to="/notifications" className="relative p-2 rounded-lg hover:bg-gray-100 transition">
                <FiBell size={20} className="text-gray-600" />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </Link>

              {/* Profile link */}
              <Link to="/profile" title="Edit Profile"
                className={`p-2 rounded-lg transition ${
                  isActive('/profile') ? 'bg-green-100 text-green-700' : 'hover:bg-gray-100 text-gray-600'
                }`}>
                <FiUser size={18} />
              </Link>

              <button onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 px-2.5 py-2 rounded-lg transition">
                <FiLogOut size={16} />
                <span className="hidden sm:block">Logout</span>
              </button>
            </>
          ) : (
            <div className="flex gap-2">
              <Link to="/login"
                className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                Login
              </Link>
              <Link to="/register"
                className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700 transition">
                Register
              </Link>
            </div>
          )}

          {/* Mobile menu */}
          <button className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <FiX size={22} className="text-gray-700" /> : <FiMenu size={22} className="text-gray-700" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t bg-white px-4 py-3 flex flex-col gap-1 fade-in">
          {navLinks.map(link => (
            <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                isActive(link.to) ? 'bg-green-100 text-green-700' : 'text-gray-700 hover:bg-gray-100'
              }`}>
              {link.label}
            </Link>
          ))}
          {user && (
            <>
              <Link to="/profile" onClick={() => setMenuOpen(false)}
                className={`px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive('/profile') ? 'bg-green-100 text-green-700' : 'text-gray-700 hover:bg-gray-100'
                }`}>
                Profile
              </Link>
              <button onClick={() => { handleLogout(); setMenuOpen(false); }}
                className="text-left px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition">
                Logout
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
