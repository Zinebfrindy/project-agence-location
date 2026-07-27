import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import PrintButton from '../../components/PrintButton';
import { PrintHeaderRow } from '../../components/BrandHeader';
import toast from 'react-hot-toast';
import { RiAddLine, RiPrinterLine } from 'react-icons/ri';

const EMPTY = { Montant_ht: '', TVA: 20, TTC: '', Num_cont: '' };

const fmt = (d) => d ? new Date(d).toLocaleDateString('fr-FR') : '—';
const fmtMoney = (v) => v !== undefined && v !== null
  ? Number(v).toLocaleString('fr-MA', { minimumFractionDigits: 2 }) + ' MAD'
  : '—';

const FactureList = () => {
  const [data, setData]       = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [loading, setLoading] = useState(true);
  const [contrats, setContrats] = useState([]);
  const [contratsData, setContratsData] = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState(EMPTY);
  const [saving, setSaving]   = useState(false);
  const [allFactures, setAllFactures] = useState([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get(`/factures?page=${page}&limit=10`);
      setData(r.data.data.rows);
      setTotal(r.data.data.total);
    } finally { setLoading(false); }
  }, [page]);

  const fetchContrats = useCallback(async () => {
    try {
      const r = await api.get('/contrats?limit=200');
      const rows = r.data.data.rows;
      setContratsData(rows);
      setContrats(rows.map((c) => ({
        value: c.Num_cont,
        label: `#${c.Num_cont} – ${c.Client_prenom} ${c.Client_nom} (${c.TTC} MAD)`,
      })));
    } catch {}
  }, []);

  const fetchAllFactures = useCallback(async () => {
    try {
      const r = await api.get('/factures?limit=1000');
      setAllFactures(r.data.data.rows);
    } catch {}
  }, []);

  useEffect(() => { fetchData(); fetchContrats(); fetchAllFactures(); }, [fetchData, fetchContrats, fetchAllFactures]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'Num_cont') {
      const contrat = contratsData.find((c) => String(c.Num_cont) === String(value));
      if (contrat) {
        const contractTTC = parseFloat(contrat.TTC) || 0;
        const facturesForContrat = allFactures.filter(f => String(f.Num_cont) === String(value));
        const totalInvoicedTTC = facturesForContrat.reduce((sum, f) => sum + (parseFloat(f.TTC) || 0), 0);
        const remainingTTC = contractTTC - totalInvoicedTTC;

        if (remainingTTC <= 0) {
          toast.error('Ce contrat est déjà entièrement facturé.');
          setForm(prev => ({ ...prev, Num_cont: '', Montant_ht: '', TVA: 20, TTC: '' }));
          return;
        }

        const newTTC = remainingTTC.toFixed(2);
        const newTVA = contrat.TVA ?? 20;
        const newHT = (remainingTTC / (1 + newTVA / 100)).toFixed(2);
        
        setForm(prev => ({ ...prev, Num_cont: value, TTC: newTTC, TVA: newTVA, Montant_ht: newHT }));
        return;
      } else {
        setForm(prev => ({ ...prev, Num_cont: value, Montant_ht: '', TVA: 20, TTC: '' }));
        return;
      }
    }

    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'Montant_ht' || name === 'TVA') {
        const ht  = parseFloat(name === 'Montant_ht' ? value : next.Montant_ht) || 0;
        const tva = parseFloat(name === 'TVA' ? value : next.TVA) || 0;
        next.TTC  = (ht * (1 + tva / 100)).toFixed(2);
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/factures', { ...form, Date_emission: new Date().toISOString().slice(0, 10) });
      toast.success('Facture créée.');
      setModal(false);
      setForm(EMPTY);
      fetchData();
      fetchAllFactures();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur.');
    } finally { setSaving(false); }
  };

  const columns = [
    { key: 'Num_fact',      label: 'N° Facture' },
    { key: 'Date_emission', label: 'Date',    render: (r) => fmt(r.Date_emission) },
    { key: 'client',        label: 'Client',  render: (r) => `${r.Client_prenom} ${r.Client_nom}` },
    { key: 'vehicule',      label: 'Véhicule', render: (r) => `${r.Marque} – ${r.Immatr}` },
    { key: 'TTC',           label: 'Total TTC', render: (r) => fmtMoney(r.TTC) },
  ];

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="no-print flex flex-wrap gap-3 justify-between items-center">
        <PrintButton title="Liste des Factures" total={total} />
        <button onClick={() => setModal(true)} className="btn-primary flex items-center gap-2">
          <RiAddLine /> Nouvelle facture
        </button>
      </div>

      {/* Print wrapper */}
      <div className="print-wrapper">
        <div className="print-header hidden" style={{ marginBottom: 20 }}>
          <PrintHeaderRow />
          <h2 style={{ textAlign: 'center', fontSize: 16, borderBottom: '2px solid #1a3a6e', paddingBottom: 6, margin: '16px 0 8px' }}>
            Liste des Factures — {new Date().toLocaleDateString('fr-FR')}
          </h2>
          <p style={{ textAlign: 'center', fontSize: 12 }}>Total : {total} facture{total > 1 ? 's' : ''}</p>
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
              <button
                onClick={() => window.open(`/facture/print/${row.Num_fact}`, '_blank')}
                className="no-print flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium p-1"
              >
                <RiPrinterLine /> Imprimer
              </button>
            )}
          />
        </div>
      </div>

      {/* Create modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title="Nouvelle facture">
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormInput label="Contrat" name="Num_cont" value={form.Num_cont} onChange={handleChange} options={contrats} required />
          <div className="grid grid-cols-2 gap-4">
            <FormInput label="Montant HT" name="Montant_ht" type="number" value={form.Montant_ht} onChange={handleChange} required />
            <FormInput label="TVA %" name="TVA" type="number" value={form.TVA} onChange={handleChange} required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-slate-700">Total TTC</label>
            <input value={form.TTC} readOnly className="input-field bg-slate-50 font-bold text-green-700" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Création...' : 'Créer'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FactureList;
