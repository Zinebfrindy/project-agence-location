import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import PrintButton from '../../components/PrintButton';
import { PrintHeaderRow } from '../../components/BrandHeader';
import toast from 'react-hot-toast';
import { RiAddLine, RiEditLine, RiDeleteBin6Line, RiPrinterLine } from 'react-icons/ri';
import { openPrintCard, fmtDatePrint, fmtMoneyPrint } from '../../utils/printCard';

const TYPE_OPTIONS = [
  { value: 'Rayure',        label: 'Rayure' },
  { value: 'Choc',          label: 'Choc' },
  { value: 'Bris de glace', label: 'Bris de glace' },
  { value: 'Intérieur',     label: 'Intérieur' },
  { value: 'Jante',         label: 'Jante' },
  { value: 'Autre',         label: 'Autre' },
];

const EMPTY = {
  Date: '', Type: '', Description: '', Estimation_frais: '', Id_veh: '',
};

const DommageList = () => {
  const [data, setData]       = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [loading, setLoading] = useState(true);
  const [vehicules, setVehicules] = useState([]);
  const [modal, setModal]     = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState(EMPTY);
  const [saving, setSaving]   = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get(`/dommages?page=${page}&limit=10`);
      setData(r.data.data.rows);
      setTotal(r.data.data.total);
    } finally { setLoading(false); }
  }, [page]);

  useEffect(() => {
    fetchData();
    api.get('/vehicules?limit=200').then((r) =>
      setVehicules(r.data.data.rows.map((v) => ({ value: v.Id_veh, label: `${v.Marque} ${v.Modele} – ${v.Immatr}` })))
    ).catch(() => {});
  }, [fetchData]);

  const openNew  = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (row) => {
    setEditing(row);
    setForm({
      Date: row.Date?.slice(0, 10) || '',
      Type: row.Type,
      Description: row.Description || '',
      Estimation_frais: row.Estimation_frais ?? '',
      Id_veh: row.Id_veh,
    });
    setModal(true);
  };
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/dommages/${editing.Id_dmg}`, form);
        toast.success('Dommage mis à jour.');
      } else {
        await api.post('/dommages', form);
        toast.success('Dommage enregistré.');
      }
      setModal(false);
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce dommage ?')) return;
    try {
      await api.delete(`/dommages/${id}`);
      toast.success('Dommage supprimé.');
      fetchData();
    } catch { toast.error('Impossible de supprimer.'); }
  };

  const fmtNum = (n) => n !== undefined && n !== null
    ? Number(n).toLocaleString('fr-MA', { minimumFractionDigits: 2 }) + ' MAD'
    : '—';

  const columns = [
    { key: 'Immatr',           label: 'Véhicule', render: (r) => `${r.Marque} ${r.Modele} – ${r.Immatr}` },
    { key: 'Type',             label: 'Type' },
    { key: 'Date',             label: 'Date', render: (r) => r.Date ? new Date(r.Date).toLocaleDateString('fr-FR') : '—' },
    { key: 'Estimation_frais', label: 'Estimation', render: (r) => fmtNum(r.Estimation_frais) },
    { key: 'Description',      label: 'Description', render: (r) => r.Description || '—' },
  ];

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="no-print flex justify-between items-center">
        <PrintButton title="Liste des Dommages" total={total} />
        <button onClick={openNew} className="btn-primary flex items-center gap-2">
          <RiAddLine /> Nouveau dommage
        </button>
      </div>

      {/* Print wrapper */}
      <div className="print-wrapper">
        <div className="print-header hidden" style={{ marginBottom: 20 }}>
          <PrintHeaderRow />
          <h2 style={{ textAlign: 'center', fontSize: 16, borderBottom: '2px solid #1a3a6e', paddingBottom: 6, margin: '16px 0 8px' }}>
            Liste des Dommages — {new Date().toLocaleDateString('fr-FR')}
          </h2>
          <p style={{ textAlign: 'center', fontSize: 12 }}>Total : {total} dommage{total > 1 ? 's' : ''}</p>
        </div>
        <div className="print-area">
          <Table
            columns={columns}
            data={data}
            loading={loading}
            page={page}
            total={total}
            limit={10}
            onPageChange={setPage}
            actions={(row) => (
              <>
                <button onClick={() => {
                  const body = `
                    <div class="title-wrap"><div class="title-bar">FICHE DOMMAGE</div>
                    <div class="title-sub"><strong>Ref. :</strong> #${row.Id_dmg} &nbsp; <strong>Édité le :</strong> ${new Date().toLocaleDateString('fr-FR')}</div></div>
                    <div class="section-title">INFORMATIONS VÉHICULE</div>
                    <div class="info-grid">
                      <div class="info-row"><span class="info-label">Véhicule :</span><span class="info-value">${row.Marque} ${row.Modele}</span></div>
                      <div class="info-row"><span class="info-label">Immatriculation :</span><span class="info-value">${row.Immatr}</span></div>
                    </div>
                    <div class="section-title">DÉTAILS DU DOMMAGE</div>
                    <div class="info-grid">
                      <div class="info-row"><span class="info-label">Type :</span><span class="info-value">${row.Type}</span></div>
                      <div class="info-row"><span class="info-label">Date :</span><span class="info-value">${fmtDatePrint(row.Date)}</span></div>
                      <div class="info-row"><span class="info-label">Estimation frais :</span><span class="info-value">${fmtMoneyPrint(row.Estimation_frais)}</span></div>
                    </div>
                    <div class="section-title">DESCRIPTION</div>
                    <div style="padding:4px 8px;font-size:10px;min-height:40px;border:1px solid #ddd;border-radius:4px">${row.Description || '—'}</div>
                    <div style="margin-top:30px;display:grid;grid-template-columns:1fr 1fr;gap:20px;text-align:center">
                      <div><div style="border-top:1px solid #444;padding-top:6px;font-size:9px;margin-top:40px">Signature du responsable</div></div>
                      <div><div style="border-top:1px solid #444;padding-top:6px;font-size:9px;margin-top:40px">Cachet ABOUELKACIM CAR</div></div>
                    </div>`;
                  openPrintCard('Fiche Dommage', body);
                }} className="no-print text-purple-600 hover:text-purple-800 p-1" title="Imprimer"><RiPrinterLine /></button>
                <button onClick={() => openEdit(row)} className="no-print text-blue-600 hover:text-blue-800 p-1"><RiEditLine /></button>
                <button onClick={() => handleDelete(row.Id_dmg)} className="no-print text-red-500 hover:text-red-700 p-1"><RiDeleteBin6Line /></button>
              </>
            )}
          />
        </div>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Modifier dommage' : 'Nouveau dommage'}>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput label="Véhicule" name="Id_veh" value={form.Id_veh} onChange={handleChange} options={vehicules} required />
          <FormInput label="Type de dommage" name="Type" value={form.Type} onChange={handleChange} options={TYPE_OPTIONS} required />
          <FormInput label="Date" name="Date" type="date" value={form.Date} onChange={handleChange} required />
          <FormInput label="Estimation frais (MAD)" name="Estimation_frais" type="number" value={form.Estimation_frais} onChange={handleChange} />
          <div className="sm:col-span-2 flex flex-col gap-1">
            <label className="text-sm font-medium text-slate-700">Description</label>
            <textarea name="Description" value={form.Description} onChange={handleChange}
              rows={3} className="input-field resize-none" placeholder="Détails du dommage..." />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DommageList;
