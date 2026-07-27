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
  // Safely extract YYYY-MM-DD regardless of time/timezone suffix
  const dateOnly = String(dateStr).slice(0, 10);
  const [y, m, d] = dateOnly.split('-').map(Number);
  // Reject zero-dates (0000-00-00) and NaN values from MySQL
  if (!y || !m || !d || y < 2000 || isNaN(y) || isNaN(m) || isNaN(d)) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(y, m - 1, d); // local-time constructor avoids UTC shift
  const diff = Math.round((target - today) / 86400000);
  return isNaN(diff) ? null : diff;
};

const EMPTY = {
  Num_police: '', Compagnie: '', Type_couverture: '',
  Montant_couverture: '', Date_deb: '', Date_fin: '', Id_veh: '',
};

const AssuranceList = () => {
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
      const r = await api.get(`/assurances?page=${page}&limit=10`);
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
  const openEdit = (row) => { setEditing(row); setForm({ ...row }); setModal(true); };
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/assurances/${editing.Num_police}`, form);
        toast.success('Assurance mise à jour.');
      } else {
        await api.post('/assurances', form);
        toast.success('Assurance créée.');
      }
      setModal(false);
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette assurance ?')) return;
    try {
      await api.delete(`/assurances/${id}`);
      toast.success('Assurance supprimée.');
      fetchData();
    } catch { toast.error('Impossible de supprimer.'); }
  };

  const columns = [
    { key: 'Num_police',        label: 'N° Police' },
    { key: 'Compagnie',         label: 'Compagnie' },
    { key: 'vehicule',          label: 'Véhicule', render: (r) => `${r.Marque} – ${r.Immatr}` },
    { key: 'Type_couverture',   label: 'Couverture' },
    { key: 'Montant_couverture',label: 'Montant', render: (r) => `${Number(r.Montant_couverture).toLocaleString('fr-MA')} MAD` },
    { key: 'Date_deb',          label: 'Début',      render: (r) => fmtDate(r.Date_deb) },
    {
      key: 'Date_fin', label: 'Expiration',
      render: (r) => (
        <span className={`flex items-center gap-1 text-sm ${isExpired(r.Date_fin) ? 'text-red-600 font-semibold' : 'text-slate-700'}`}>
          {isExpired(r.Date_fin) && <RiAlertLine className="text-red-500" />}
          {fmtDate(r.Date_fin)}
        </span>
      ),
    },
  ];

  // Keep the existing isExpired helper for the table column styling
  const isExpired = (date) => date && new Date(date) < new Date();

  // Compute expiry warnings from all loaded rows
  const warnings = data
    .map((row) => {
      const days = daysUntil(row.Date_fin);
      if (days === null || isNaN(days)) return null;
      if (days > WARN_DAYS) return null;  // hide if more than 15 days away
      return { id: row.Num_police, row, days };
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
                    {row.Marque} – {row.Immatr} &nbsp;|&nbsp; Police n° {row.Num_police} &nbsp;({row.Compagnie})
                  </span>
                  {' — '}
                  {expired
                    ? <>Assurance <strong>expirée</strong> depuis <strong>{Math.abs(days)} jour{Math.abs(days) > 1 ? 's' : ''}</strong> (fin : {fmtDate(row.Date_fin)})</>
                    : <>Expire dans <strong>{days} jour{days > 1 ? 's' : ''}</strong> — date d’expiration : <strong>{fmtDate(row.Date_fin)}</strong></>}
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
        <PrintButton title="Liste des Assurances" total={total} />
        <button onClick={openNew} className="btn-primary flex items-center gap-2">
          <RiAddLine /> Nouvelle assurance
        </button>
      </div>

      {/* Print wrapper */}
      <div className="print-wrapper">
        <div className="print-header hidden" style={{ marginBottom: 20 }}>
          <PrintHeaderRow />
          <h2 style={{ textAlign: 'center', fontSize: 16, borderBottom: '2px solid #1a3a6e', paddingBottom: 6, margin: '16px 0 8px' }}>
            Liste des Assurances / Visites — {new Date().toLocaleDateString('fr-FR')}
          </h2>
          <p style={{ textAlign: 'center', fontSize: 12 }}>Total : {total} dossier{total > 1 ? 's' : ''}</p>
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
                    <div class="title-wrap"><div class="title-bar">FICHE ASSURANCE</div>
                    <div class="title-sub"><strong>Police N° :</strong> ${row.Num_police} &nbsp; <strong>Édité le :</strong> ${new Date().toLocaleDateString('fr-FR')}</div></div>
                    <div class="section-title">INFORMATIONS VÉHICULE</div>
                    <div class="info-grid">
                      <div class="info-row"><span class="info-label">Véhicule :</span><span class="info-value">${row.Marque} ${row.Modele || ''}</span></div>
                      <div class="info-row"><span class="info-label">Immatriculation :</span><span class="info-value">${row.Immatr}</span></div>
                    </div>
                    <div class="section-title">DÉTAILS DE L'ASSURANCE</div>
                    <div class="info-grid">
                      <div class="info-row"><span class="info-label">N° Police :</span><span class="info-value">${row.Num_police}</span></div>
                      <div class="info-row"><span class="info-label">Compagnie :</span><span class="info-value">${row.Compagnie}</span></div>
                      <div class="info-row"><span class="info-label">Type de couverture :</span><span class="info-value">${row.Type_couverture}</span></div>
                      <div class="info-row"><span class="info-label">Montant couverture :</span><span class="info-value">${fmtMoneyPrint(row.Montant_couverture)}</span></div>
                      <div class="info-row"><span class="info-label">Date début :</span><span class="info-value">${fmtDatePrint(row.Date_deb)}</span></div>
                      <div class="info-row"><span class="info-label">Date fin :</span><span class="info-value">${fmtDatePrint(row.Date_fin)}</span></div>
                    </div>
                    <div style="margin-top:30px;display:grid;grid-template-columns:1fr 1fr;gap:20px;text-align:center">
                      <div><div style="border-top:1px solid #444;padding-top:6px;font-size:9px;margin-top:40px">Signature du responsable</div></div>
                      <div><div style="border-top:1px solid #444;padding-top:6px;font-size:9px;margin-top:40px">Cachet ABOUELKACIM CAR</div></div>
                    </div>`;
                  openPrintCard('Fiche Assurance', body);
                }} className="no-print text-purple-600 hover:text-purple-800 p-1" title="Imprimer"><RiPrinterLine /></button>
                <button onClick={() => openEdit(row)} className="no-print text-blue-600 hover:text-blue-800 p-1"><RiEditLine /></button>
                <button onClick={() => handleDelete(row.Num_police)} className="no-print text-red-500 hover:text-red-700 p-1"><RiDeleteBin6Line /></button>
              </>
            )}
          />
        </div>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Modifier assurance' : 'Nouvelle assurance'}>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput label="N° Police" name="Num_police" value={form.Num_police} onChange={handleChange} required disabled={!!editing} />
          <FormInput label="Compagnie" name="Compagnie" value={form.Compagnie} onChange={handleChange} required />
          <FormInput label="Véhicule" name="Id_veh" value={form.Id_veh} onChange={handleChange} options={vehicules} required />
          <FormInput label="Type de couverture" name="Type_couverture" value={form.Type_couverture} onChange={handleChange} required />
          <FormInput label="Montant couverture (MAD)" name="Montant_couverture" type="number" value={form.Montant_couverture} onChange={handleChange} required />
          <div />
          <FormInput label="Date début" name="Date_deb" type="date" value={form.Date_deb} onChange={handleChange} required />
          <FormInput label="Date fin" name="Date_fin" type="date" value={form.Date_fin} onChange={handleChange} required />
          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AssuranceList;
