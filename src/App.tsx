import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { VillageProfilePage } from './pages/VillageProfilePage';
import { WardsPage } from './pages/WardsPage';
import { ElectedMembersPage } from './pages/ElectedMembersPage';
import { StaffPage } from './pages/StaffPage';
import { GalleryPage } from './pages/GalleryPage';
import { NoticesPage } from './pages/NoticesPage';
import { DevelopmentWorksPage } from './pages/DevelopmentWorksPage';
import { ContactPage } from './pages/ContactPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Protected Admin Routes (outside the 9 public pages count) */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />

          {/* Public Portal: Homepage + Exactly 9 Public Information Pages */}
          <Route path="/" element={<Layout><HomePage /></Layout>} />
          <Route path="/about" element={<Layout><AboutPage /></Layout>} />
          <Route path="/village-profile" element={<Layout><VillageProfilePage /></Layout>} />
          <Route path="/wards" element={<Layout><WardsPage /></Layout>} />
          <Route path="/elected-members" element={<Layout><ElectedMembersPage /></Layout>} />
          <Route path="/staff" element={<Layout><StaffPage /></Layout>} />
          <Route path="/gallery" element={<Layout><GalleryPage /></Layout>} />
          <Route path="/notices" element={<Layout><NoticesPage /></Layout>} />
          <Route path="/development-works" element={<Layout><DevelopmentWorksPage /></Layout>} />
          <Route path="/contact" element={<Layout><ContactPage /></Layout>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
