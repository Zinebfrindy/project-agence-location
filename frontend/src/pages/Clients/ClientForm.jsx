// ClientForm is used as a standalone route if needed.
// Most editing is handled inline via ClientList modal.
import { useNavigate } from 'react-router-dom';
const ClientForm = () => {
  const navigate = useNavigate();
  return (
    <div className="card max-w-md mx-auto text-center">
      <p className="text-slate-500 mb-4">Utilisez la page Clients pour ajouter ou modifier un client.</p>
      <button onClick={() => navigate('/clients')} className="btn-primary">Retour aux clients</button>
    </div>
  );
};
export default ClientForm;
