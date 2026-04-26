import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/ui/ProtectedRoute';

import HomePage from './pages/HomePage';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import SurplusPage from './pages/SurplusPage';
import SurplusDetail from './pages/SurplusDetail';
import RecipesPage from './pages/RecipesPage';
import CommunityPage from './pages/CommunityPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';

import UserDashboard from './pages/user/UserDashboard';
import FridgeAI from './pages/user/FridgeAI';
import MyRecipes from './pages/user/MyRecipes';

import RestaurantDashboard from './pages/restaurant/RestaurantDashboard';
import PostSurplus from './pages/restaurant/PostSurplus';

import NgoDashboard from './pages/ngo/NgoDashboard';
import NgoHistory from './pages/ngo/NgoHistory';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCommunity from './pages/admin/AdminCommunity';
import AdminSurplus from './pages/admin/AdminSurplus';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      <Routes>
        {/* Public with layout */}
        <Route path="/" element={<HomePage />} />
        <Route path="/surplus" element={<Layout><SurplusPage /></Layout>} />
        <Route path="/surplus/:id" element={<Layout><SurplusDetail /></Layout>} />
        <Route path="/recipes" element={<Layout><RecipesPage /></Layout>} />
        <Route path="/community" element={<Layout><CommunityPage /></Layout>} />

        {/* Auth (no layout) */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Protected — any logged-in user */}
        <Route path="/notifications" element={
          <Layout><ProtectedRoute><NotificationsPage /></ProtectedRoute></Layout>
        } />
        <Route path="/profile" element={
          <Layout><ProtectedRoute><ProfilePage /></ProtectedRoute></Layout>
        } />
        <Route path="/my-recipes" element={
          <Layout><ProtectedRoute><MyRecipes /></ProtectedRoute></Layout>
        } />
        <Route path="/fridge" element={
          <Layout><ProtectedRoute><FridgeAI /></ProtectedRoute></Layout>
        } />

        {/* User */}
        <Route path="/dashboard" element={
          <Layout><ProtectedRoute roles={['user']}><UserDashboard /></ProtectedRoute></Layout>
        } />

        {/* Restaurant */}
        <Route path="/restaurant" element={
          <Layout><ProtectedRoute roles={['restaurant']}><RestaurantDashboard /></ProtectedRoute></Layout>
        } />
        <Route path="/restaurant/post-surplus" element={
          <Layout><ProtectedRoute roles={['restaurant']}><PostSurplus /></ProtectedRoute></Layout>
        } />

        {/* NGO */}
        <Route path="/ngo" element={
          <Layout><ProtectedRoute roles={['ngo']}><NgoDashboard /></ProtectedRoute></Layout>
        } />
        <Route path="/ngo/history" element={
          <Layout><ProtectedRoute roles={['ngo']}><NgoHistory /></ProtectedRoute></Layout>
        } />

        {/* Admin */}
        <Route path="/admin" element={
          <Layout><ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute></Layout>
        } />
        <Route path="/admin/users" element={
          <Layout><ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute></Layout>
        } />
        <Route path="/admin/community" element={
          <Layout><ProtectedRoute roles={['admin']}><AdminCommunity /></ProtectedRoute></Layout>
        } />
        <Route path="/admin/surplus" element={
          <Layout><ProtectedRoute roles={['admin']}><AdminSurplus /></ProtectedRoute></Layout>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
