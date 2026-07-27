import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import PrintButton from '../../components/PrintButton';
import { PrintHeaderRow } from '../../components/BrandHeader';
import toast from 'react-hot-toast';
import { RiAddLine, RiEditLine, RiDeleteBin6Line, RiCarLine, RiGridLine, RiListUnordered, RiArrowDownSLine, RiArrowUpSLine, RiPrinterLine } from 'react-icons/ri';
import Spinner from '../../components/Spinner';
import { fmtDate } from '../../utils/fmtDate';
import { openPrintCard } from '../../utils/printCard';

const EMPTY = { Immatr: '', Marque: '', Modele: '', Couleur: '', Ref_cat: '' };

const COULEUR_OPTIONS = [
  { value: 'Blanc', label: 'Blanc' },
  { value: 'Noir', label: 'Noir' },
  { value: 'Gris', label: 'Gris' },
  { value: 'Bleu', label: 'Bleu' },
  { value: 'Rouge', label: 'Rouge' },
  { value: 'Vert', label: 'Vert' },
  { value: 'Argent', label: 'Argent' },
];

const VehiculeList = () => {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [filterCat, setFilterCat] = useState('');
  const [viewCard, setViewCard] = useState(false);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [filterDispo, setFilterDispo] = useState(''); // '' = Tous, '1' = Disponible, '0' = En location
  
  // Expanded Maintenances sub-table
  const [expandedVeh, setExpandedVeh] = useState(null);
  const [maintenances, setMaintenances] = useState([]);
  const [loadingMaintenances, setLoadingMaintenances] = useState(false);

  const fetchCats = useCallback(async () => {
    try {
      const r = await api.get('/categories?limit=50');
      setCategories(r.data.data.rows);
    } catch {}
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get(`/vehicules?page=${page}&limit=50`); // Increased limit to allow reliable local filtering
      let rows = r.data.data.rows;
      if (filterCat) rows = rows.filter((v) => v.Ref_cat === filterCat);
      if (filterDispo !== '') rows = rows.filter((v) => String(v.Est_Disponible) === filterDispo);
      setData(rows);
      setTotal(rows.length); // Total now reflects the filtered array
    } finally { setLoading(false); }
  }, [page, filterCat, filterDispo]);

  useEffect(() => { fetchCats(); }, [fetchCats]);
  useEffect(() => { fetchData(); }, [fetchData]);

  const toggleExpand = async (id) => {
    if (expandedVeh === id) {
      setExpandedVeh(null);
      return;
    }
    setExpandedVeh(id);
    setLoadingMaintenances(true);
    try {
      const r = await api.get(`/maintenances?Id_veh=${id}&limit=50`);
      setMaintenances(r.data.data?.rows || []);
    } catch {
      toast.error('Erreur lors du chargement des maintenances.');
    } finally {
      setLoadingMaintenances(false);
    }
  };

  const openNew = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (row) => { setEditing(row); setForm({ ...row }); setModal(true); };
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/vehicules/${editing.Id_veh}`, form);
        toast.success('Véhicule mis à jour.');
      } else {
        await api.post('/vehicules', form);
        toast.success('Véhicule créé.');
      }
      setModal(false);
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce véhicule ?')) return;
    try {
      await api.delete(`/vehicules/${id}`);
      toast.success('Véhicule supprimé.');
      fetchData();
    } catch { toast.error('Impossible de supprimer.'); }
  };

  const catOptions = categories.map((c) => ({ value: c.Ref_cat, label: `${c.Nom} (${c.Prix_jours} MAD/j)` }));

  const columns = [
    { key: 'Immatr',       label: 'Immatriculation' },
    { key: 'Marque',       label: 'Marque / Modèle', render: (r) => `${r.Marque} ${r.Modele}` },
    { key: 'Couleur',      label: 'Couleur' },
    { key: 'Categorie_nom',label: 'Catégorie' },
    { key: 'Prix_jours',   label: 'Tarif/jour', render: (r) => `${r.Prix_jours} MAD` },
    { 
      key: 'Est_Disponible', 
      label: 'Disponibilité', 
      render: (r) => (
        <span className={`px-2 py-1 rounded-full text-xs font-bold ${r.Est_Disponible ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {r.Est_Disponible ? '🟢 Disponible' : '🔴 En location'}
        </span>
      )
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="no-print flex flex-wrap gap-3 justify-between items-center">
        <div className="flex gap-3 items-center">
          <PrintButton title="Liste des Véhicules" total={total} />
          <select
            value={filterCat}
            onChange={(e) => { setFilterCat(e.target.value); setPage(1); }}
            className="input-field w-48"
          >
            <option value="">Toutes catégories</option>
            {categories.map((c) => <option key={c.Ref_cat} value={c.Ref_cat}>{c.Nom}</option>)}
          </select>
          <select
            value={filterDispo}
            onChange={(e) => { setFilterDispo(e.target.value); setPage(1); }}
            className="input-field w-40"
          >
            <option value="">Tous les statuts</option>
            <option value="1">Disponibles</option>
            <option value="0">En location</option>
          </select>
          <button onClick={() => setViewCard(!viewCard)} className="btn-secondary p-2">
            {viewCard ? <RiListUnordered className="text-lg" /> : <RiGridLine className="text-lg" />}
          </button>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center gap-2">
          <RiAddLine /> Nouveau véhicule
        </button>
      </div>

      {viewCard ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((v) => (
            <div key={v.Id_veh} className="card hover:shadow-md transition-shadow relative">
              <div className="absolute top-4 right-4">
                <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${v.Est_Disponible ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {v.Est_Disponible ? 'Disponible' : 'En location'}
                </span>
              </div>
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-blue-100 text-blue-700 p-3 rounded-xl">
                  <RiCarLine className="text-2xl" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">{v.Marque} {v.Modele}</p>
                  <p className="text-xs text-slate-500">{v.Immatr}</p>
                </div>
              </div>
              <div className="text-sm text-slate-600 space-y-1">
                <p><span className="font-medium">Couleur :</span> {v.Couleur}</p>
                <p><span className="font-medium">Catégorie :</span> {v.Categorie_nom}</p>
                <p><span className="font-medium">Tarif :</span> {v.Prix_jours} MAD / jour</p>
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => openEdit(v)} className="no-print btn-secondary flex-1 text-sm flex justify-center items-center gap-1"><RiEditLine />Modifier</button>
                <button onClick={() => handleDelete(v.Id_veh)} className="no-print btn-danger flex-1 text-sm flex justify-center items-center gap-1"><RiDeleteBin6Line />Supprimer</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="print-wrapper">
          <div className="print-header hidden" style={{ marginBottom: 20 }}>
            <PrintHeaderRow />
            <h2 style={{ textAlign: 'center', fontSize: 16, borderBottom: '2px solid #1a3a6e', paddingBottom: 6, margin: '16px 0 8px' }}>
              Liste des Véhicules — {new Date().toLocaleDateString('fr-FR')}
            </h2>
            <p style={{ textAlign: 'center', fontSize: 12 }}>Total : {total} véhicule{total > 1 ? 's' : ''}</p>
          </div>
          <div className="print-area">
            <Table
              columns={columns}
              data={data}
              loading={loading}
              page={page}
              total={total}
              limit={50}
              onPageChange={setPage}
              expandedRowKey={(row) => expandedVeh === row.Id_veh}
              expandedRowContent={(row) => (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded m-2 shadow-inner">
                  <h4 className="text-sm font-bold text-slate-700 mb-2 border-b pb-1">
                    Historique des Maintenances ({row.Marque} {row.Immatr})
                  </h4>
                  {loadingMaintenances ? (
                    <Spinner size="sm" />
                  ) : maintenances.length > 0 ? (
                    <table className="w-full text-xs text-left bg-white rounded border overflow-hidden">
                      <thead className="bg-slate-100 text-slate-600">
                        <tr>
                          <th className="p-2 font-semibold">Intervention</th>
                          <th className="p-2 font-semibold">Début</th>
                          <th className="p-2 font-semibold">Fin</th>
                          <th className="p-2 font-semibold">Coût</th>
                          <th className="p-2 font-semibold">Statut</th>
                        </tr>
                      </thead>
                      <tbody>
                        {maintenances.map((m, idx) => (
                          <tr key={m.Id_maint || idx} className="border-t border-slate-100">
                            <td className="p-2">{m.Type_intervention}</td>
                            <td className="p-2">{fmtDate(m.Date_deb)}</td>
                            <td className="p-2">{fmtDate(m.Date_fin)}</td>
                            <td className="p-2">{m.Cout ? `${m.Cout} MAD` : '—'}</td>
                            <td className="p-2">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                m.Statut === 'Planifiée' ? 'bg-yellow-100 text-yellow-700' :
                                m.Statut === 'En_cours' ? 'bg-blue-100 text-blue-700' :
                                m.Statut === 'Terminée' ? 'bg-green-100 text-green-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {m.Statut?.replace('_', ' ')}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-xs text-slate-500 italic">Aucune maintenance enregistrée pour ce véhicule.</p>
                  )}
                </div>
              )}
              actions={(row) => (
                <div className="flex justify-end gap-2 items-center">
                  <button onClick={() => {
                    const body = `
                      <div class="title-wrap"><div class="title-bar">FICHE VÉHICULE</div>
                      <div class="title-sub"><strong>Ref. :</strong> #${row.Id_veh} &nbsp; <strong>Édité le :</strong> ${new Date().toLocaleDateString('fr-FR')}</div></div>
                      <div class="section-title">INFORMATIONS DU VÉHICULE</div>
                      <div class="info-grid">
                        <div class="info-row"><span class="info-label">Marque / Modèle :</span><span class="info-value">${row.Marque} ${row.Modele}</span></div>
                        <div class="info-row"><span class="info-label">Immatriculation :</span><span class="info-value">${row.Immatr}</span></div>
                        <div class="info-row"><span class="info-label">Couleur :</span><span class="info-value">${row.Couleur}</span></div>
                        <div class="info-row"><span class="info-label">Catégorie :</span><span class="info-value">${row.Categorie_nom || ''}</span></div>
                        <div class="info-row"><span class="info-label">Tarif / jour :</span><span class="info-value">${row.Prix_jours} MAD</span></div>
                        <div class="info-row"><span class="info-label">Disponibilité :</span><span class="info-value">${row.Est_Disponible ? 'Disponible' : 'En location'}</span></div>
                      </div>
                      <div style="margin-top:30px;display:grid;grid-template-columns:1fr 1fr;gap:20px;text-align:center">
                        <div><div style="border-top:1px solid #444;padding-top:6px;font-size:9px;margin-top:40px">Signature du responsable</div></div>
                        <div><div style="border-top:1px solid #444;padding-top:6px;font-size:9px;margin-top:40px">Cachet ABOUELKACIM CAR</div></div>
                      </div>`;
                    openPrintCard('Fiche Véhicule', body);
                  }} className="no-print text-purple-600 hover:text-purple-800 p-1" title="Imprimer"><RiPrinterLine /></button>
                  <button onClick={() => toggleExpand(row.Id_veh)} className="no-print text-slate-500 hover:text-slate-800 p-1 bg-slate-100 rounded" title="Voir les maintenances">
                    {expandedVeh === row.Id_veh ? <RiArrowUpSLine /> : <RiArrowDownSLine />}
                  </button>
                  <button onClick={() => openEdit(row)} className="no-print text-blue-600 hover:text-blue-800 p-1"><RiEditLine /></button>
                  <button onClick={() => handleDelete(row.Id_veh)} className="no-print text-red-500 hover:text-red-700 p-1"><RiDeleteBin6Line /></button>
                </div>
              )}
            />
          </div>
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Modifier véhicule' : 'Nouveau véhicule'}>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput label="Immatriculation" name="Immatr" value={form.Immatr} onChange={handleChange} required />
          <FormInput label="Marque" name="Marque" value={form.Marque} onChange={handleChange} required />
          <FormInput label="Modèle" name="Modele" value={form.Modele} onChange={handleChange} required />
          <FormInput label="Couleur" name="Couleur" value={form.Couleur} onChange={handleChange} options={COULEUR_OPTIONS} required />
          <FormInput label="Catégorie" name="Ref_cat" value={form.Ref_cat} onChange={handleChange} options={catOptions} required />
          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default VehiculeList;
