import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, AppContext } from './context/AppContext';
import { Toaster } from 'react-hot-toast';

// Layout & Core Common Components
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';

// Page Components
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { StudentDashboard } from './pages/StudentDashboard';
import { StudentComplaintForm } from './pages/StudentComplaintForm';
import { MaintenanceDashboard } from './pages/MaintenanceDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminUsers } from './pages/AdminUsers';
import { AdminCategories } from './pages/AdminCategories';
import { AdminReports } from './pages/AdminReports';
import { Profile } from './pages/Profile';

/**
 * Structural shell wrapping the application once logged-in
 */
const AppLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      <Navbar />
      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
      <Footer />
    </div>
  );
};

/**
 * Handles role-based route access controls
 */
const NavigationRoutes = () => {
  const { currentUser } = useContext(AppContext);

  if (!currentUser) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  // Active student routing layout
  if (currentUser.role === 'Student') {
    return (
      <AppLayout>
        <Routes>
          <Route path="/" element={<StudentDashboard />} />
          <Route path="/raise" element={<StudentComplaintForm />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    );
  }

  // Active maintenance staff routing layout
  if (currentUser.role === 'Maintenance Staff') {
    return (
      <AppLayout>
        <Routes>
          <Route path="/" element={<MaintenanceDashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    );
  }

  // Active admin routing layout
  if (currentUser.role === 'Admin') {
    return (
      <AppLayout>
        <Routes>
          <Route path="/" element={<AdminDashboard />} />
          <Route path="/users" element={<AdminUsers />} />
          <Route path="/categories" element={<AdminCategories />} />
          <Route path="/reports" element={<AdminReports />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    );
  }

  return <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <NavigationRoutes />
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#ffffff',
              color: '#334155',
              fontSize: '12px',
              fontWeight: '500',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)'
            }
          }}
        />
      </BrowserRouter>
    </AppProvider>
  );
}
