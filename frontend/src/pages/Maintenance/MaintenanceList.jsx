import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import PrintButton from '../../components/PrintButton';
import { PrintHeaderRow } from '../../components/BrandHeader';
import toast from 'react-hot-toast';
import { RiAddLine, RiEditLine, RiDeleteBin6Line, RiAlertLine, RiTimeLine, RiCloseLine, RiPrinterLine } from 'react-icons/ri';
import { fmtDate } from '../../utils/fmtDate';
import { openPrintCard, fmtDatePrint, fmtMoneyPrint } from '../../utils/printCard';

/** Number of days before Date_fin to start showing warnings */
const WARN_DAYS = 15;

/**
 * Returns the number of whole days between today (midnight) and the given date.
 * Negative = already expired. Returns null for missing/invalid dates.
 */
const daysUntil = (dateStr) => {
  if (!dateStr) return null;
  const dateOnly = String(dateStr).slice(0, 10);
  const [y, m, d] = dateOnly.split('-').map(Number);
  if (!y || !m || !d || y < 2000 || isNaN(y) || isNaN(m) || isNaN(d)) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(y, m - 1, d);
  const diff = Math.round((target - today) / 86400000);
  return isNaN(diff) ? null : diff;
};

const STATUT_BADGE = {
  Planifiée:  'bg-yellow-100 text-yellow-700',
  En_cours:   'bg-blue-100  text-blue-700',
  Terminée:   'bg-green-100 text-green-700',
  Annulée:    'bg-red-100   text-red-700',
};

const EMPTY = {
  Type_intervention: '', Description: '', Date_deb: '',
  Date_fin: '', Cout: '', Statut: 'Planifiée', Id_veh: '',
};

const STATUT_OPTIONS = [
  { value: 'Planifiée', label: 'Planifiée' },
  { value: 'En_cours',  label: 'En cours' },
  { value: 'Terminée',  label: 'Terminée' },
  { value: 'Annulée',   label: 'Annulée' },
];

const MaintenanceList = () => {
  const [data, setData]     = useState([]);
  const [total, setTotal]   = useState(0);
  const [page, setPage]     = useState(1);
  const [loading, setLoading] = useState(true);
  const [vehicules, setVehicules] = useState([]);
  const [modal, setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]     = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [dismissedWarnings, setDismissedWarnings] = useState(new Set());

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get(`/maintenances?page=${page}&limit=10`);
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
  const openEdit = (row) => { setEditing(row); setForm({ ...row, Date_fin: row.Date_fin || '' }); setModal(true); };
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/maintenances/${editing.Id_maint}`, form);
        toast.success('Maintenance mise à jour.');
      } else {
        await api.post('/maintenances', form);
        toast.success('Maintenance créée.');
      }
      setModal(false);
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette maintenance ?')) return;
    try {
      await api.delete(`/maintenances/${id}`);
      toast.success('Maintenance supprimée.');
      fetchData();
    } catch { toast.error('Impossible de supprimer.'); }
  };

  const columns = [
    { key: 'Immatr',            label: 'Véhicule', render: (r) => `${r.Marque} – ${r.Immatr}` },
    { key: 'Type_intervention', label: 'Type' },
    { key: 'Date_deb',          label: 'Début',  render: (r) => fmtDate(r.Date_deb) },
    { key: 'Date_fin',          label: 'Fin',    render: (r) => fmtDate(r.Date_fin) },
    { key: 'Cout',              label: 'Coût', render: (r) => `${Number(r.Cout).toLocaleString('fr-MA')} MAD` },
    {
      key: 'Statut', label: 'Statut',
      render: (r) => (
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${STATUT_BADGE[r.Statut] || ''}`}>
          {r.Statut}
        </span>
      ),
    },
  ];

  // Compute expiry warnings from all loaded rows
  const warnings = data
    .map((row) => {
      const days = daysUntil(row.Date_fin);
      if (days === null || isNaN(days)) return null;
      if (days > WARN_DAYS) return null;  // hide if more than 15 days away
      return { id: row.Id_maint, row, days };
    })
    .filter(Boolean)
    .filter((w) => !dismissedWarnings.has(w.id));

  return (
    <div className="space-y-4">
      {/* ── Expiry warning banner ── */}
      {warnings.length > 0 && (
        <div className="no-print space-y-2">
          {warnings.map(({ id, row, days }) => {
            const expired = days < 0;
            return (
              <div
                key={id}
                className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm font-medium shadow-sm
                  ${expired
                    ? 'border-red-300 bg-red-50 text-red-800 dark:border-red-700 dark:bg-red-950/40 dark:text-red-300'
                    : 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300'}
                `}
              >
                {expired
                  ? <RiAlertLine className="mt-0.5 shrink-0 text-red-500" size={18} />
                  : <RiTimeLine  className="mt-0.5 shrink-0 text-amber-500" size={18} />}
                <div className="flex-1">
                  <span className="font-semibold">
                    {row.Marque} – {row.Immatr} &nbsp;|&nbsp; {row.Type_intervention}
                  </span>
                  {' — '}
                  {expired
                    ? <>Maintenance <strong>expirée</strong> depuis <strong>{Math.abs(days)} jour{Math.abs(days) > 1 ? 's' : ''}</strong> (fin : {fmtDate(row.Date_fin)})</>
                    : <>Date de fin dans <strong>{days} jour{days > 1 ? 's' : ''}</strong> — expire le <strong>{fmtDate(row.Date_fin)}</strong></>}
                </div>
                <button
                  onClick={() => setDismissedWarnings((prev) => new Set([...prev, id]))}
                  className="ml-auto shrink-0 opacity-60 hover:opacity-100"
                  title="Ignorer"
                >
                  <RiCloseLine size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Top bar */}
      <div className="no-print flex justify-between items-center">
        <PrintButton title="Liste des Maintenances" total={total} />
        <button onClick={openNew} className="btn-primary flex items-center gap-2">
          <RiAddLine /> Nouvelle maintenance
        </button>
      </div>

      {/* Print wrapper */}
      <div className="print-wrapper">
        <div className="print-header hidden" style={{ marginBottom: 20 }}>
          <PrintHeaderRow />
          <h2 style={{ textAlign: 'center', fontSize: 16, borderBottom: '2px solid #1a3a6e', paddingBottom: 6, margin: '16px 0 8px' }}>
            Liste des Maintenances — {new Date().toLocaleDateString('fr-FR')}
          </h2>
          <p style={{ textAlign: 'center', fontSize: 12 }}>Total : {total} intervention{total > 1 ? 's' : ''}</p>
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
                    <div class="title-wrap"><div class="title-bar">FICHE MAINTENANCE</div>
                    <div class="title-sub"><strong>Ref. :</strong> #${row.Id_maint} &nbsp; <strong>Édité le :</strong> ${new Date().toLocaleDateString('fr-FR')}</div></div>
                    <div class="section-title">INFORMATIONS VÉHICULE</div>
                    <div class="info-grid">
                      <div class="info-row"><span class="info-label">Véhicule :</span><span class="info-value">${row.Marque} ${row.Modele}</span></div>
                      <div class="info-row"><span class="info-label">Immatriculation :</span><span class="info-value">${row.Immatr}</span></div>
                    </div>
                    <div class="section-title">DÉTAILS DE L'INTERVENTION</div>
                    <div class="info-grid">
                      <div class="info-row"><span class="info-label">Type :</span><span class="info-value">${row.Type_intervention}</span></div>
                      <div class="info-row"><span class="info-label">Statut :</span><span class="info-value">${row.Statut?.replace('_', ' ')}</span></div>
                      <div class="info-row"><span class="info-label">Date début :</span><span class="info-value">${fmtDatePrint(row.Date_deb)}</span></div>
                      <div class="info-row"><span class="info-label">Date fin :</span><span class="info-value">${fmtDatePrint(row.Date_fin)}</span></div>
                      <div class="info-row"><span class="info-label">Coût :</span><span class="info-value">${fmtMoneyPrint(row.Cout)}</span></div>
                    </div>
                    <div class="section-title">DESCRIPTION</div>
                    <div style="padding:4px 8px;font-size:10px;min-height:40px;border:1px solid #ddd;border-radius:4px">${row.Description || '—'}</div>
                    <div style="margin-top:30px;display:grid;grid-template-columns:1fr 1fr;gap:20px;text-align:center">
                      <div><div style="border-top:1px solid #444;padding-top:6px;font-size:9px;margin-top:40px">Signature du responsable</div></div>
                      <div><div style="border-top:1px solid #444;padding-top:6px;font-size:9px;margin-top:40px">Cachet ABOUELKACIM CAR</div></div>
                    </div>`;
                  openPrintCard('Fiche Maintenance', body);
                }} className="no-print text-purple-600 hover:text-purple-800 p-1" title="Imprimer"><RiPrinterLine /></button>
                <button onClick={() => openEdit(row)} className="no-print text-blue-600 hover:text-blue-800 p-1"><RiEditLine /></button>
                <button onClick={() => handleDelete(row.Id_maint)} className="no-print text-red-500 hover:text-red-700 p-1"><RiDeleteBin6Line /></button>
              </>
            )}
          />
        </div>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Modifier maintenance' : 'Nouvelle maintenance'}>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput label="Véhicule" name="Id_veh" value={form.Id_veh} onChange={handleChange} options={vehicules} required />
          <FormInput label="Type d'intervention" name="Type_intervention" value={form.Type_intervention} onChange={handleChange} required />
          <FormInput label="Date début" name="Date_deb" type="date" value={form.Date_deb} onChange={handleChange} required />
          <FormInput label="Date fin" name="Date_fin" type="date" value={form.Date_fin} onChange={handleChange} />
          <FormInput label="Coût (MAD)" name="Cout" type="number" value={form.Cout} onChange={handleChange} />
          <FormInput label="Statut" name="Statut" value={form.Statut} onChange={handleChange} options={STATUT_OPTIONS} required />
          <div className="sm:col-span-2 flex flex-col gap-1">
            <label className="text-sm font-medium text-slate-700">Description</label>
            <textarea name="Description" value={form.Description} onChange={handleChange}
              rows={3} className="input-field resize-none" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MaintenanceList;
