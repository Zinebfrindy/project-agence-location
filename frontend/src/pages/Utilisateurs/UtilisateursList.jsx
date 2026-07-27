import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import toast from 'react-hot-toast';
import { RiAddLine, RiDeleteBin6Line } from 'react-icons/ri';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const EMPTY = {
  Nom: '', Prenom: '', Email: '', Username: '', Password: '', Role: 'Admin', Statut: 'Actif'
};

const UtilisateursList = () => {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.username !== 'zineb') {
      toast.error('Accès refusé.');
      navigate('/');
    }
  }, [user, navigate]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get(`/utilisateurs?page=${page}&limit=10`);
      setData(r.data.data.rows);
      setTotal(r.data.data.total);
    } catch (err) {
      toast.error('Erreur lors du chargement des administrateurs.');
    } finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openNew = () => { setForm(EMPTY); setModal(true); };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/utilisateurs', form);
      toast.success('Administrateur créé.');
      setModal(false);
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, username) => {
    if (username === 'zineb') {
      return toast.error('Impossible de supprimer le super admin.');
    }
    if (!confirm('Supprimer cet administrateur ?')) return;
    try {
      const res = await api.delete(`/utilisateurs/${id}`);
      toast.success(res.data.message || 'Administrateur supprimé.');
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Impossible de supprimer.');
    }
  };

  const columns = [
    { key: 'Id_user', label: 'ID' },
    { key: 'Username', label: "Nom d'utilisateur" },
    { key: 'Nom',    label: 'Nom', render: (r) => `${r.Prenom} ${r.Nom}` },
    { key: 'Email',  label: 'Email' },
    { key: 'Role',   label: 'Rôle' },
    { key: 'Statut', label: 'Statut' },
  ];

  if (user?.username !== 'zineb') return null;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Gestion des Administrateurs</h2>
        <button onClick={openNew} className="btn-primary flex items-center gap-2">
          <RiAddLine /> Nouveau Admin
        </button>
      </div>

      <div className="card">
        <Table
          columns={columns}
          data={data}
          loading={loading}
          page={page}
          total={total}
          limit={10}
          onPageChange={setPage}
          actions={(row) => (
            row.Username !== 'zineb' && (
              <button onClick={() => handleDelete(row.Id_user, row.Username)} className="text-red-500 hover:text-red-700 p-1" title="Supprimer">
                <RiDeleteBin6Line />
              </button>
            )
          )}
        />
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Nouveau Administrateur" size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormInput label="Prénom" name="Prenom" value={form.Prenom} onChange={handleChange} required />
          <FormInput label="Nom" name="Nom" value={form.Nom} onChange={handleChange} required />
          <FormInput label="Email" name="Email" type="email" value={form.Email} onChange={handleChange} required />
          <FormInput label="Nom d'utilisateur" name="Username" value={form.Username} onChange={handleChange} required />
          <FormInput label="Mot de passe" name="Password" type="password" value={form.Password} onChange={handleChange} required />
          
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Création...' : 'Créer'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UtilisateursList;
