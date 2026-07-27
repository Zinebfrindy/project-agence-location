import { Routes, Route, Navigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ClientList from './pages/Clients/ClientList';
import VehiculeList from './pages/Vehicules/VehiculeList';
import ContratList from './pages/Contrats/ContratList';
import ContratForm from './pages/Contrats/ContratForm';
import PaiementList from './pages/Paiements/PaiementList';
import MaintenanceList from './pages/Maintenance/MaintenanceList';
import AssuranceList from './pages/Assurance/AssuranceList';
import CategorieList from './pages/Categories/CategorieList';
import FactureList from './pages/Factures/FactureList';
import FacturePrint from './pages/Factures/FacturePrint';
import ContratPrint from './pages/Contrats/ContratPrint';
import DommageList from './pages/Dommages/DommageList';
import UtilisateursList from './pages/Utilisateurs/UtilisateursList';

const PAGE_TITLES = {
  '/':             'Tableau de bord',
  '/clients':      'Clients',
  '/vehicules':    'Véhicules',
  '/categories':   'Catégories',
  '/contrats':     'Contrats',
  '/paiements':    'Paiements',
  '/maintenances': 'Maintenance',
  '/dommages':     'Dommages',
  '/assurances':   'Assurances',
  '/factures':     'Factures',
  '/utilisateurs': 'Administrateurs',
};

const AppLayout = ({ children }) => {
  const { pathname } = useLocation();
  const title = PAGE_TITLES[pathname] || 'Location Voiture';
  return (
    <div className="flex min-h-screen" style={{ background: '#080C14' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={title} />
        <main className="flex-1 p-6 overflow-auto page-content">{children}</main>
      </div>
    </div>
  );
};

const App = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    {/* Standalone print pages — no layout wrapper */}
    <Route path="/facture/print/:id" element={<FacturePrint />} />
    <Route path="/contrat/print/:id" element={<ContratPrint />} />
    <Route
      path="/*"
      element={
        <ProtectedRoute>
          <AppLayout>
            <Routes>
              <Route path="/"              element={<Dashboard />} />
              <Route path="/clients"       element={<ClientList />} />
              <Route path="/vehicules"     element={<VehiculeList />} />
              <Route path="/categories"    element={<CategorieList />} />
              <Route path="/contrats"      element={<ContratList />} />
              <Route path="/contrats/new"  element={<ContratForm />} />
              <Route path="/contrats/:id/edit" element={<ContratForm />} />
              <Route path="/paiements"     element={<PaiementList />} />
              <Route path="/maintenances"  element={<MaintenanceList />} />
              <Route path="/dommages"      element={<DommageList />} />
              <Route path="/assurances"    element={<AssuranceList />} />
              <Route path="/factures"      element={<FactureList />} />
              <Route path="/utilisateurs"  element={<UtilisateursList />} />
              <Route path="*"             element={<Navigate to="/" replace />} />
            </Routes>
          </AppLayout>
        </ProtectedRoute>
      }
    />
  </Routes>
);

export default App;
