import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';
import ClasesPage from './pages/ClasesPage.jsx';
import ClaseFormPage from './pages/ClaseFormPage.jsx';
import ReservaFormPage from './pages/ReservaFormPage.jsx';
import ReservasPage from './pages/ReservasPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MembresiaFormPage from './pages/MembresiaFormPage.jsx';
import MembresiaPage from './pages/MembresiaPage.jsx';
import RolesPage from './pages/RolesPage.jsx';
import ReportesPage from './pages/ReportesPage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import PerfilPage from './pages/PerfilPage.jsx';
import RecoverPasswordPage from './pages/RecoverPasswordPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import { getCurrentUserId, getSession } from './services/session.js';

function ProfileRedirect() {
  const userId = getCurrentUserId();
  return <Navigate to={userId ? `/usuarios/${userId}` : '/login'} replace />;
}

function AdminRoute({ children }) {
  const session = getSession();
  if (!session?.user) return <Navigate to="/login" replace />;
  if (session.user.role !== 'admin') return <Navigate to="/menu" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/recuperar-contrasena" element={<RecoverPasswordPage />} />
      </Route>

      <Route element={<AppLayout />}>
        <Route path="/menu" element={<MenuPage />} />

        <Route path="/clases" element={<ClasesPage />} />
        <Route
          path="/clases/nuevo"
          element={
            <AdminRoute>
              <ClaseFormPage />
            </AdminRoute>
          }
        />
        <Route
          path="/clases/:id"
          element={
            <AdminRoute>
              <ClaseFormPage />
            </AdminRoute>
          }
        />

        <Route path="/reservas" element={<ReservasPage />} />
        <Route path="/reservas/nuevo" element={<ReservaFormPage />} />
        <Route path="/reservas/:id" element={<ReservaFormPage />} />

        <Route path="/membresias" element={<MembresiaPage />} />
        <Route
          path="/membresias/nuevo"
          element={
            <AdminRoute>
              <MembresiaFormPage />
            </AdminRoute>
          }
        />
        <Route
          path="/membresias/:id"
          element={
            <AdminRoute>
              <MembresiaFormPage />
            </AdminRoute>
          }
        />

        <Route path="/perfil" element={<ProfileRedirect />} />
        <Route path="/usuarios/:id" element={<PerfilPage />} />

        <Route
          path="/roles"
          element={
            <AdminRoute>
              <RolesPage />
            </AdminRoute>
          }
        />
        <Route
          path="/reportes"
          element={
            <AdminRoute>
              <ReportesPage />
            </AdminRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}