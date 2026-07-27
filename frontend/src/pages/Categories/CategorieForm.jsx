import { useState, useEffect } from 'react';
import FormInput from '../../components/FormInput';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const CategorieForm = ({ open, onClose, initialData, onSave }) => {
  const [formData, setFormData] = useState({ Ref_cat: '', Nom: '', Prix_jours: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) setFormData(initialData || { Ref_cat: '', Nom: '', Prix_jours: '' });
  }, [open, initialData]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initialData?.Ref_cat) await api.put(`/categories/${initialData.Ref_cat}`, formData);
      else await api.post('/categories', formData);
      toast.success('Catégorie enregistrée');
      onSave();
    } catch (err) {
      toast.error('Erreur lors de l’enregistrement');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormInput
        label="Référence (ex: ECO, SUV)"
        name="Ref_cat"
        value={formData.Ref_cat}
        onChange={handleChange}
        required
        disabled={!!initialData?.Ref_cat}
      />
      <FormInput
        label="Nom de la catégorie"
        name="Nom"
        value={formData.Nom}
        onChange={handleChange}
        required
      />
      <FormInput
        label="Prix par jour (MAD)"
        name="Prix_jours"
        type="number"
        step="0.01"
        value={formData.Prix_jours}
        onChange={handleChange}
        required
      />
      
      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
          Annuler
        </button>
        <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
          Enregistrer
        </button>
      </div>
    </form>
  );
};

export default CategorieForm;
