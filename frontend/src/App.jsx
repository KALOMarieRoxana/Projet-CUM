import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifierEmail from './pages/VerifierEmail';
import Dashboard from './pages/Dashboard';
import Paiement from './pages/Paiement';
import MesDemandes from './pages/MesDemandes'; 
import NouvelleDemande from './pages/NouvelleDemande';
import Statistiques from './pages/Statistiques';
import MesTelechargements from './pages/MesTelechargements';
import AdminDemandes from './pages/AdminDemandes';
import Home from './pages/Home';
import { DashboardDataProvider } from './context/DashboardDataContext';
import Information from './pages/Information';

function RouteProtegee({ children }) {
  const { utilisateur } = useAuth();
  return utilisateur ? children : <Navigate to="/connexion" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/information" element={<Information />} />
      <Route path="/connexion" element={<Login />} />
      <Route path="/inscription" element={<Register />} />
      <Route path="/verifier-email" element={<VerifierEmail />} />
      <Route path="/tableau-de-bord" element={<RouteProtegee><Dashboard /></RouteProtegee>} />
      <Route path="/paiement/:idDemande" element={<Paiement />} />
      <Route path="/mes-demandes" element={<RouteProtegee><MesDemandes /></RouteProtegee>} />
      <Route path="/nouvelle-demande" element={<RouteProtegee><NouvelleDemande /></RouteProtegee>} />
      <Route path="/statistiques" element={<RouteProtegee><Statistiques /></RouteProtegee>} />
      <Route path="/mes-telechargements" element={<MesTelechargements />} />
      <Route path="/admin/demandes" element={<RouteProtegee><AdminDemandes /></RouteProtegee>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      {/* ✅ DashboardDataProvider enveloppe les routes, à l'intérieur de AuthProvider
          (il a besoin de useAuth pour savoir quand charger/vider les données).
          Comme il ne se démonte jamais entre les pages, les données du tableau de
          bord (profil, demandes, types d'actes) restent en mémoire pendant toute
          la session : aller sur Statistiques puis revenir sur le tableau de bord
          ne redéclenche plus de chargement. */}
      <DashboardDataProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </DashboardDataProvider>
    </AuthProvider>
  );
}
