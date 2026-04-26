import Navbar from './Navbar';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {children}
      </main>
      <footer className="bg-gray-900 text-gray-400 text-center text-xs py-4 mt-8">
        🌱 Feeding Communities — Reducing food waste, empowering families.
      </footer>
    </div>
  );
}
