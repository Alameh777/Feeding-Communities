import { Link } from 'react-router-dom';
import useAuthStore from '../store/authStore';

function scrollTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const offset = 72; // fixed navbar height
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: 'smooth' });
}

const STATS = [
  { value: '2,400+', label: 'Meals Saved' },
  { value: '150+',   label: 'Restaurants' },
  { value: '80+',    label: 'NGO Partners' },
  { value: '12k+',   label: 'Families Helped' },
];

const STEPS = [
  {
    num: '01',
    icon: '🍽️',
    title: 'Restaurants Post Surplus',
    desc: 'At the end of each day, restaurants and bakeries list their surplus food in seconds — quantity, location, and pickup window.',
  },
  {
    num: '02',
    icon: '🔔',
    title: 'Live Notifications',
    desc: 'NGOs and families nearby get real-time alerts. No polling, no delays — WebSocket-powered instant updates.',
  },
  {
    num: '03',
    icon: '✅',
    title: 'Claim & Pick Up',
    desc: 'One tap to claim. The restaurant confirms, you pick it up. Zero waste, zero hunger, zero cost.',
  },
];

const FEATURES = [
  { icon: '🗺️',  title: 'Interactive Map',       desc: 'Browse available food on a live map. Filter by dietary needs, distance, and food type.' },
  { icon: '🤖',  title: 'AI Recipe Generator',    desc: 'Scan your fridge or type ingredients. Our AI creates culturally-aware recipes in seconds.' },
  { icon: '📊',  title: 'Surplus Prediction',     desc: 'Machine learning predicts which restaurants will have surplus on which days of the week.' },
  { icon: '💬',  title: 'Community Hub',          desc: 'Share recipes, food tips, and stories. Build connections in your neighborhood.' },
  { icon: '🌍',  title: 'Cultural Cuisine',       desc: 'Recipes tailored to Algerian, Moroccan, Mediterranean, and dozens of other cuisines.' },
  { icon: '📱',  title: 'Real-time Updates',      desc: 'Everything updates live — claims, approvals, new listings — without a page reload.' },
];

const ROLES = [
  {
    role: 'Restaurants & Bakeries',
    emoji: '🏪',
    color: 'from-orange-500 to-amber-500',
    light: 'bg-orange-50 border-orange-200',
    perks: ['Post surplus in under 60 seconds', 'Track claims and pickups', 'AI-powered surplus predictions', 'Build community goodwill'],
  },
  {
    role: 'NGOs & Food Banks',
    emoji: '🤝',
    color: 'from-blue-500 to-indigo-500',
    light: 'bg-blue-50 border-blue-200',
    perks: ['Instant alerts for nearby food', 'Bulk claim management', 'Full pickup history & reports', 'Map view of all listings'],
  },
  {
    role: 'Families & Individuals',
    emoji: '👨‍👩‍👧',
    color: 'from-green-500 to-emerald-500',
    light: 'bg-green-50 border-green-200',
    perks: ['Browse free surplus food', 'AI Fridge Chef for budget meals', 'Cultural recipe community', 'Dietary preference filters'],
  },
];

const TESTIMONIALS = [
  {
    quote: "We used to throw away 15kg of bread every night. Now it's claimed within minutes. This platform changed everything for us.",
    name: 'Karim Benali',
    role: 'Owner, La Boulangerie du Coin',
    avatar: 'KB',
    color: 'bg-orange-500',
  },
  {
    quote: "Our NGO now feeds 40% more families with the same budget. The live map and instant notifications are game-changers.",
    name: 'Nadia Ferhat',
    role: 'Director, Food Relief Algeria',
    avatar: 'NF',
    color: 'bg-blue-500',
  },
  {
    quote: "The AI suggested a traditional couscous recipe from ingredients I already had. My kids loved it. Truly remarkable.",
    name: 'Sarah Ahmed',
    role: 'Community Member',
    avatar: 'SA',
    color: 'bg-green-500',
  },
];

export default function HomePage() {
  const { user } = useAuthStore();

  const dashboardLink = () => {
    switch (user?.role) {
      case 'admin':      return '/admin';
      case 'restaurant': return '/restaurant';
      case 'ngo':        return '/ngo';
      default:           return '/dashboard';
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans">

      {/* ── NAVBAR ── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg text-gray-900">
            <span className="text-2xl">🌱</span>
            <span>Feeding <span className="text-green-600">Communities</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-gray-600">
            <button onClick={() => scrollTo('how-it-works')} className="hover:text-green-600 transition">How It Works</button>
            <button onClick={() => scrollTo('features')}     className="hover:text-green-600 transition">Features</button>
            <button onClick={() => scrollTo('for-you')}      className="hover:text-green-600 transition">For You</button>
            <Link to="/surplus"                              className="hover:text-green-600 transition">Browse Food</Link>
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <Link to={dashboardLink()}
                className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl text-sm font-semibold transition">
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/login"
                  className="text-sm font-medium text-gray-700 hover:text-green-600 transition px-3 py-2">
                  Sign In
                </Link>
                <Link to="/register"
                  className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl text-sm font-semibold transition">
                  Join Today
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center overflow-hidden pt-16">
        {/* background image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1600&auto=format&fit=crop&q=80"
            alt="Community food sharing"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-gray-900/70 to-gray-900/30" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block bg-green-500/20 text-green-300 border border-green-500/30 text-xs font-semibold px-3 py-1 rounded-full mb-6 tracking-wide uppercase">
              Fighting Food Waste in Real Time
            </span>
            <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight">
              Surplus food.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400">
                Real families.
              </span><br />
              Zero waste.
            </h1>
            <p className="mt-6 text-lg text-gray-300 leading-relaxed max-w-lg">
              We connect restaurants with surplus food to families and NGOs who need it — instantly, for free, powered by AI.
            </p>
            <div className="flex flex-wrap gap-4 mt-10">
              <Link to={user ? dashboardLink() : '/register'}
                className="bg-green-500 hover:bg-green-400 text-white px-8 py-4 rounded-2xl font-bold text-lg transition shadow-lg shadow-green-500/30">
                {user ? 'Go to Dashboard →' : 'Join Today — It\'s Free'}
              </Link>
              <Link to="/surplus"
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-8 py-4 rounded-2xl font-semibold text-lg transition backdrop-blur-sm">
                Browse Food Near You
              </Link>
            </div>
          </div>

          {/* Floating stats card */}
          <div className="hidden md:block">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 text-white">
              <p className="text-sm font-medium text-green-300 mb-6 uppercase tracking-wider">Impact so far</p>
              <div className="grid grid-cols-2 gap-6">
                {STATS.map(s => (
                  <div key={s.label}>
                    <p className="text-4xl font-extrabold text-white">{s.value}</p>
                    <p className="text-sm text-gray-300 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-3">
                <div className="flex -space-x-2">
                  {['bg-orange-400','bg-blue-400','bg-purple-400','bg-pink-400'].map((c,i) => (
                    <div key={i} className={`w-8 h-8 rounded-full ${c} border-2 border-white/30 flex items-center justify-center text-xs text-white font-bold`}>
                      {['K','N','S','A'][i]}
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-300">Joined this week</p>
              </div>
            </div>
          </div>
        </div>

        {/* scroll hint */}
        <button onClick={() => scrollTo('how-it-works')} className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 hover:text-white/80 animate-bounce text-2xl transition">↓</button>
      </section>

      {/* ── STATS BAR (mobile) ── */}
      <section className="md:hidden bg-gray-900 py-8">
        <div className="grid grid-cols-2 gap-6 max-w-sm mx-auto px-6">
          {STATS.map(s => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-extrabold text-green-400">{s.value}</p>
              <p className="text-xs text-gray-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-green-600 font-semibold text-sm uppercase tracking-widest">Simple by design</span>
            <h2 className="text-4xl font-extrabold text-gray-900 mt-2">How It Works</h2>
            <p className="text-gray-500 mt-4 max-w-xl mx-auto">Three steps from surplus to plate. No friction, no delay.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* connecting line */}
            <div className="hidden md:block absolute top-16 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-green-200 via-green-400 to-green-200" />
            {STEPS.map((s, i) => (
              <div key={i} className="relative bg-white rounded-3xl border border-gray-100 shadow-sm p-8 hover:shadow-lg transition">
                <div className="absolute -top-4 left-8 bg-green-600 text-white text-xs font-black px-3 py-1 rounded-full">{s.num}</div>
                <div className="text-5xl mb-4 mt-2">{s.icon}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PHOTO BAND ── */}
      <section className="h-72 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1593113598332-cd288d649433?w=1600&auto=format&fit=crop&q=80"
          alt="Community volunteers"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent flex items-end pb-10 px-10">
          <p className="text-white text-2xl md:text-3xl font-bold max-w-2xl leading-snug">
            "Every meal saved is a story of dignity, connection, and hope."
          </p>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-green-600 font-semibold text-sm uppercase tracking-widest">Everything you need</span>
            <h2 className="text-4xl font-extrabold text-gray-900 mt-2">Built for Impact</h2>
            <p className="text-gray-500 mt-4 max-w-xl mx-auto">A full platform — not just a listing board. Real technology for real change.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <div key={i} className="group p-7 rounded-3xl border border-gray-100 hover:border-green-200 hover:bg-green-50/40 transition-all duration-200">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-green-700 transition">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI SECTION ── */}
      <section className="py-24 bg-gray-950 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{backgroundImage: 'radial-gradient(circle at 30% 50%, #22c55e 0%, transparent 60%), radial-gradient(circle at 80% 20%, #10b981 0%, transparent 50%)'}} />
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center relative z-10">
          <div>
            <span className="inline-block bg-green-500/20 text-green-400 border border-green-500/30 text-xs font-semibold px-3 py-1 rounded-full mb-6 uppercase tracking-wide">
              Powered by Groq AI
            </span>
            <h2 className="text-4xl font-extrabold text-white leading-tight">
              Your personal<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">
                AI Fridge Chef
              </span>
            </h2>
            <p className="text-gray-400 mt-5 leading-relaxed">
              Tell us what's in your fridge — or just snap a photo. Our AI generates a complete recipe tailored to your culture, dietary needs, and budget. Powered by Llama 3.3 70B via Groq.
            </p>
            <ul className="mt-7 space-y-3">
              {['Scan fridge with your camera', 'Algerian, Mediterranean & 10+ cuisines', 'Respects halal, vegan, gluten-free', 'Saves to your personal cookbook'].map(item => (
                <li key={item} className="flex items-center gap-3 text-sm text-gray-300">
                  <span className="w-5 h-5 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center text-green-400 text-xs">✓</span>
                  {item}
                </li>
              ))}
            </ul>
            <Link to={user ? '/fridge' : '/register'}
              className="inline-block mt-9 bg-green-500 hover:bg-green-400 text-white px-7 py-3.5 rounded-2xl font-bold transition shadow-lg shadow-green-500/20">
              Try AI Chef →
            </Link>
          </div>

          {/* Mock terminal card */}
          <div className="bg-gray-900 rounded-3xl border border-gray-700 overflow-hidden shadow-2xl">
            <div className="bg-gray-800 px-5 py-3 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-400" />
              <span className="w-3 h-3 rounded-full bg-yellow-400" />
              <span className="w-3 h-3 rounded-full bg-green-400" />
              <span className="ml-3 text-xs text-gray-400 font-mono">AI Fridge Chef</span>
            </div>
            <div className="p-6 font-mono text-sm space-y-3">
              <p className="text-gray-400">Ingredients detected:</p>
              <p className="text-green-400">→ tomatoes, onions, lentils, cumin, olive oil</p>
              <p className="text-gray-400 mt-4">Generating recipe...</p>
              <div className="bg-gray-800 rounded-xl p-4 mt-2 space-y-2">
                <p className="text-white font-bold">🍲 Algerian Red Lentil Shorba</p>
                <p className="text-gray-400 text-xs">Prep: 10min · Cook: 25min · Serves 4</p>
                <p className="text-xs text-green-300 mt-2">Cultural: Algerian · Dietary: Halal, Vegan</p>
                <div className="mt-3 space-y-1">
                  {['Sauté onions in olive oil until golden', 'Add lentils, tomatoes and cumin', 'Simmer 20min until creamy'].map((s, i) => (
                    <p key={i} className="text-xs text-gray-300">{i+1}. {s}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── WHO IT'S FOR ── */}
      <section id="for-you" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-green-600 font-semibold text-sm uppercase tracking-widest">Built for everyone</span>
            <h2 className="text-4xl font-extrabold text-gray-900 mt-2">Who It's For</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {ROLES.map((r, i) => (
              <div key={i} className={`rounded-3xl border-2 ${r.light} p-8 hover:shadow-lg transition`}>
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${r.color} flex items-center justify-center text-3xl mb-5 shadow-lg`}>
                  {r.emoji}
                </div>
                <h3 className="font-bold text-gray-900 text-xl mb-5">{r.role}</h3>
                <ul className="space-y-3">
                  {r.perks.map(p => (
                    <li key={p} className="flex items-start gap-2.5 text-sm text-gray-600">
                      <span className="text-green-500 font-bold mt-0.5">✓</span>
                      {p}
                    </li>
                  ))}
                </ul>
                <Link to="/register"
                  className={`mt-8 block text-center py-3 rounded-2xl font-semibold text-sm bg-gradient-to-r ${r.color} text-white hover:opacity-90 transition`}>
                  Get Started →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PHOTO BAND 2 ── */}
      <section className="h-64 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1600&auto=format&fit=crop&q=80"
          alt="Cooking together"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-green-900/60 flex items-center justify-center">
          <p className="text-white text-3xl md:text-4xl font-extrabold text-center px-6">
            Good food. Good people. Good impact.
          </p>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-green-600 font-semibold text-sm uppercase tracking-widest">Real stories</span>
            <h2 className="text-4xl font-extrabold text-gray-900 mt-2">What People Say</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="bg-gray-50 border border-gray-100 rounded-3xl p-8 hover:shadow-md transition">
                <div className="text-4xl text-green-200 font-serif leading-none mb-4">"</div>
                <p className="text-gray-700 text-sm leading-relaxed italic">{t.quote}</p>
                <div className="flex items-center gap-3 mt-7 pt-5 border-t border-gray-200">
                  <div className={`w-10 h-10 rounded-full ${t.color} flex items-center justify-center text-white text-sm font-bold`}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="py-24 bg-gradient-to-br from-green-600 via-emerald-600 to-teal-600 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{backgroundImage: 'radial-gradient(circle at 20% 80%, white 0%, transparent 50%), radial-gradient(circle at 80% 10%, white 0%, transparent 40%)'}} />
        <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
          <div className="text-6xl mb-6">🌱</div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-white leading-tight">
            Ready to make<br />a difference?
          </h2>
          <p className="text-green-100 mt-5 text-lg leading-relaxed max-w-xl mx-auto">
            Join thousands of restaurants, NGOs, and families already using Feeding Communities to fight food waste every single day.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
            <Link to="/register"
              className="bg-white text-green-700 hover:bg-green-50 px-10 py-4 rounded-2xl font-extrabold text-lg transition shadow-xl">
              Join Today — It's Free
            </Link>
            <Link to="/surplus"
              className="bg-white/15 hover:bg-white/25 text-white border border-white/30 px-10 py-4 rounded-2xl font-semibold text-lg transition backdrop-blur-sm">
              Browse Food
            </Link>
          </div>
          <p className="text-green-200 text-xs mt-6">No credit card. No catch. Just food where it's needed.</p>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-gray-950 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2 text-white font-bold text-lg">
              <span className="text-2xl">🌱</span>
              Feeding Communities
            </div>
            <div className="flex gap-6 text-sm">
              <Link to="/surplus"   className="hover:text-white transition">Browse Food</Link>
              <Link to="/recipes"   className="hover:text-white transition">Recipes</Link>
              <Link to="/community" className="hover:text-white transition">Community</Link>
              <Link to="/login"     className="hover:text-white transition">Sign In</Link>
              <Link to="/register"  className="hover:text-white transition">Register</Link>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-xs text-gray-600">
            © 2026 Feeding Communities — Reducing food waste, empowering families, celebrating culture.
          </div>
        </div>
      </footer>

    </div>
  );
}
