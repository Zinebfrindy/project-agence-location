import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import PrintButton from '../../components/PrintButton';
import { PrintHeaderRow } from '../../components/BrandHeader';
import toast from 'react-hot-toast';
import { RiAddLine, RiEditLine, RiDeleteBin6Line, RiPrinterLine } from 'react-icons/ri';
import { useAuth } from '../../context/AuthContext';
import { fmtDate } from '../../utils/fmtDate';

const EMPTY = { Montant: '', Mode_paiement: '', Date_paiement: '', Quittance: '', Num_cont: '' };

const MODE_OPTIONS = [
  { value: 'Espèces', label: 'Espèces' },
  { value: 'Carte_bancaire', label: 'Carte bancaire' },
  { value: 'Virement', label: 'Virement' },
  { value: 'Chèque', label: 'Chèque' },
];

const printPaiementCard = (paiement, fmtDateFn) => {
  const NAVY = '#041530';
  const carLogoSvg = `<svg width="160" viewBox="0 0 300 100" xmlns="http://www.w3.org/2000/svg">
    <g fill="${NAVY}">
      <path d="M22 65 C20 60, 25 50, 45 42 C60 36, 100 20, 160 25 C200 28, 250 35, 275 45 C285 49, 288 55, 285 62 C280 72, 270 70, 260 70 L230 70 C225 70, 220 65, 215 65 C205 65, 200 70, 195 70 L105 70 C100 70, 95 65, 85 65 C75 65, 70 70, 65 70 L35 70 C25 70, 23 68, 22 65 Z"/>
      <path d="M80 43 C95 35, 130 29, 160 30 C190 31, 220 38, 240 45 L150 45 L80 43 Z" fill="#fff" />
      <path d="M40 50 C100 45, 180 45, 260 55 L255 58 C180 48, 100 48, 38 53 Z" fill="#fff" />
      <circle cx="85" cy="72" r="16" fill="${NAVY}" />
      <circle cx="85" cy="72" r="8" fill="#fff" />
      <circle cx="85" cy="72" r="3" fill="${NAVY}" />
      <circle cx="215" cy="72" r="16" fill="${NAVY}" />
      <circle cx="215" cy="72" r="8" fill="#fff" />
      <circle cx="215" cy="72" r="3" fill="${NAVY}" />
    </g>
  </svg>`;

  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Reçu de Paiement</title>
  <style>
    @page { size: auto; margin: 0mm; }
    body { font-family: Arial, sans-serif; width: 210mm; padding: 20mm; margin: 0 auto; box-sizing: border-box; font-size: 16pt; color: #1e293b; display: flex; flex-direction: column; min-height: 95vh; }
    .brand-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
    .brand-left { display: flex; flex-direction: column; align-items: center; min-width: 200px; }
    .brand-name { color: ${NAVY}; font-size: 18px; font-weight: 900; letter-spacing: 0.5px; margin-top: -8px; font-family: sans-serif; }
    .brand-right { text-align: center; color: #000; font-size: 11px; font-weight: bold; font-family: serif; }
    .brand-right p { margin: 0 0 6px 0; }
    .brand-right .contact { font-style: italic; font-weight: normal; color: #2b7a9f; }
    .brand-right .contact b { color: #000; font-style: normal; font-weight: bold; }
    h1 { font-size: 28pt; border-bottom: 4px solid #1e3a8a; padding-bottom: 20px; margin-bottom: 40px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; }
    .label { font-size: 14pt; color: #64748b; margin-bottom: 8px; }
    .value { font-weight: 600; font-size: 18pt; }
    .full { grid-column: 1 / -1; }
    .print-footer { margin-top: auto; border-top: 2px solid ${NAVY}; padding-top: 6px; text-align: center; font-size: 8px; color: #444; padding-bottom: 20mm; }
  </style>
  </head><body>
  <div class="brand-header">
    <div class="brand-left">
      ${carLogoSvg}
      <div class="brand-name">ABOUELKACIM CAR</div>
    </div>
    <div class="brand-right">
      <p style="font-size:13px">Société Abouelkacim Car</p>
      <p style="font-size:12px">Nouaceur - Casablanca</p>
      <p class="contact"><b>Téléphone :</b> 022-53-87-17 / 0808528520 / <b>Email :</b> location.abouelkacim.car@gmail.com</p>
    </div>
  </div>
  <h1>Reçu de Paiement</h1><div class="grid">
  <div><div class="label">N° Paiement</div><div class="value">#${paiement.Num_paie}</div></div>
  <div><div class="label">Contrat</div><div class="value">#${paiement.Num_cont}</div></div>
  <div><div class="label">Date</div><div class="value">${fmtDateFn(paiement.Date_paiement)}</div></div>
  <div><div class="label">Mode</div><div class="value">${paiement.Mode_paiement?.replace('_', ' ')}</div></div>
  <div><div class="label">Montant</div><div class="value">${Number(paiement.Montant).toLocaleString('fr-MA')} MAD</div></div>
  <div><div class="label">Quittance</div><div class="value">${paiement.Quittance || '—'}</div></div>
  </div>
  <div style="margin-top: 50px; text-align: right; font-style: italic; color: #64748b; font-size: 16px;">
    Signature / Cachet
  </div>
  <div class="print-footer">
    ABOUELKACIM CAR &middot; Nouaceur - Casablanca<br />
    TEL: 022-53-87-17 / 0808528520 &middot; E-MAIL: location.abouelkacim.car@gmail.com
  </div>
  <script>window.onload=()=>{window.print();setTimeout(()=>window.close(),500);}<\/script></body></html>`);
  w.document.close();
};

const PaiementList = () => {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [contrats, setContrats] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const { user } = useAuth();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get(`/paiements?page=${page}&limit=10`);
      setData(r.data.data.rows);
      setTotal(r.data.data.total);
    } finally { setLoading(false); }
  }, [page]);

  const fetchContrats = useCallback(async () => {
    try {
      const r = await api.get('/contrats?limit=200');
      setContrats(r.data.data.rows.map((c) => ({
        value: c.Num_cont,
        label: `#${c.Num_cont} – ${c.Client_prenom} ${c.Client_nom} (${c.TTC} MAD)`,
      })));
    } catch {}
  }, []);

  useEffect(() => { fetchData(); fetchContrats(); }, [fetchData, fetchContrats]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/paiements/${editing.Num_paie}`, form);
        toast.success('Paiement mis à jour.');
      } else {
        await api.post('/paiements', form);
        toast.success('Paiement enregistré.');
      }
      setModal(false);
      setForm(EMPTY);
      setEditing(null);
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce paiement ?')) return;
    try {
      await api.delete(`/paiements/${id}`);
      toast.success('Paiement supprimé.');
      fetchData();
    } catch {
      toast.error('Impossible de supprimer.');
    }
  };

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setModal(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      ...row,
      Date_paiement: row.Date_paiement ? new Date(row.Date_paiement).toISOString().split('T')[0] : ''
    });
    setModal(true);
  };

  const columns = [
    { key: 'Num_paie',      label: 'N°' },
    { key: 'Num_cont',      label: 'Contrat', render: (r) => `#${r.Num_cont}` },
    { key: 'Montant',       label: 'Montant', render: (r) => `${Number(r.Montant).toLocaleString('fr-MA')} MAD` },
    { key: 'Mode_paiement', label: 'Mode', render: (r) => (
        <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
          {r.Mode_paiement?.replace('_', ' ')}
        </span>
      ),
    },
    { key: 'Date_paiement', label: 'Date', render: (r) => fmtDate(r.Date_paiement) },
    { key: 'Quittance',     label: 'Quittance' },
  ];

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="no-print flex justify-between items-center">
        <PrintButton title="Liste des Paiements" total={total} />
        <button onClick={openNew} className="btn-primary flex items-center gap-2">
          <RiAddLine /> Enregistrer paiement
        </button>
      </div>

      {/* Print wrapper */}
      <div className="print-wrapper">
        <div className="print-header hidden" style={{ marginBottom: 20 }}>
          <PrintHeaderRow />
          <h2 style={{ textAlign: 'center', fontSize: 16, borderBottom: '2px solid #1a3a6e', paddingBottom: 6, margin: '16px 0 8px' }}>
            Liste des Paiements — {new Date().toLocaleDateString('fr-FR')}
          </h2>
          <p style={{ textAlign: 'center', fontSize: 12 }}>Total : {total} paiement{total > 1 ? 's' : ''}</p>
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
                <button onClick={() => printPaiementCard(row, fmtDate)} className="no-print text-purple-600 hover:text-purple-800 p-1" title="Imprimer reçu">
                  <RiPrinterLine />
                </button>
                {user?.username === 'zineb' && (
                  <>
                    <button onClick={() => openEdit(row)} className="no-print text-blue-600 hover:text-blue-800 p-1" title="Modifier">
                      <RiEditLine />
                    </button>
                    <button onClick={() => handleDelete(row.Num_paie)} className="no-print text-red-500 hover:text-red-700 p-1" title="Supprimer">
                      <RiDeleteBin6Line />
                    </button>
                  </>
                )}
              </>
            )}
          />
        </div>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? "Modifier un paiement" : "Enregistrer un paiement"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormInput label="Contrat" name="Num_cont" value={form.Num_cont} onChange={handleChange} options={contrats} required />
          <FormInput label="Montant (MAD)" name="Montant" type="number" value={form.Montant} onChange={handleChange} required />
          <FormInput label="Mode de paiement" name="Mode_paiement" value={form.Mode_paiement} onChange={handleChange} options={MODE_OPTIONS} required />
          <FormInput label="Date" name="Date_paiement" type="date" value={form.Date_paiement} onChange={handleChange} required />
          <FormInput label="N° Quittance" name="Quittance" value={form.Quittance} onChange={handleChange} placeholder="QT-2026-XXX" />
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PaiementList;
