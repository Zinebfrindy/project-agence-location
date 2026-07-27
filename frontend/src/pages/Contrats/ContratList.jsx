import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import Table from '../../components/Table';
import PrintButton from '../../components/PrintButton';
import { PrintHeaderRow } from '../../components/BrandHeader';
import toast from 'react-hot-toast';
import { RiAddLine, RiEditLine, RiDeleteBin6Line, RiPrinterLine, RiArrowDownSLine, RiArrowUpSLine } from 'react-icons/ri';
import { useNavigate } from 'react-router-dom';
import Spinner from '../../components/Spinner';
import { fmtDate } from '../../utils/fmtDate';

const STATUS_BADGE = {
  En_cours: 'bg-green-100 text-green-700',
  Terminé:  'bg-slate-100  text-slate-600',
  Annulé:   'bg-red-100    text-red-600',
};

const ContratList = () => {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const navigate = useNavigate();

  // Expanded Paiements sub-table
  const [expandedCont, setExpandedCont] = useState(null);
  const [paiements, setPaiements] = useState([]);
  const [loadingPaiements, setLoadingPaiements] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get(`/contrats?page=${page}&limit=10`);
      let rows = r.data.data.rows;
      if (filterStatus) rows = rows.filter((c) => c.Statut === filterStatus);
      setData(rows);
      setTotal(r.data.data.total);
    } finally { setLoading(false); }
  }, [page, filterStatus]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const toggleExpand = async (id) => {
    if (expandedCont === id) {
      setExpandedCont(null);
      return;
    }
    setExpandedCont(id);
    setLoadingPaiements(true);
    try {
      const r = await api.get(`/paiements?page=1&limit=50`);
      // API currently might not strictly filter by Num_cont if not supported in backend,
      // so we filter on the frontend just to be safe.
      const allPaiements = r.data.data?.rows || [];
      setPaiements(allPaiements.filter(p => String(p.Num_cont) === String(id)));
    } catch {
      toast.error('Erreur lors du chargement des paiements.');
    } finally {
      setLoadingPaiements(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce contrat ?')) return;
    try {
      await api.delete(`/contrats/${id}`);
      toast.success('Contrat supprimé.');
      fetchData();
    } catch { toast.error('Impossible de supprimer.'); }
  };

  const columns = [
    { key: 'Num_cont',     label: 'N°', render: (r) => `#${r.Num_cont}` },
    { key: 'client',       label: 'Client', render: (r) => `${r.Client_prenom} ${r.Client_nom}` },
    { key: 'vehicule',     label: 'Véhicule', render: (r) => `${r.Marque} – ${r.Immatr}` },
    { key: 'Date_dep',     label: 'Départ',  render: (r) => fmtDate(r.Date_dep) },
    { key: 'Date_rtr',     label: 'Retour',  render: (r) => fmtDate(r.Date_rtr) },
    { key: 'Duree',        label: 'Durée', render: (r) => `${r.Duree} j` },
    { key: 'TTC',          label: 'TTC', render: (r) => `${Number(r.TTC).toLocaleString('fr-MA')} MAD` },
    {
      key: 'Statut', label: 'Statut',
      render: (r) => (
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE[r.Statut] || ''}`}>
          {r.Statut?.replace('_', ' ')}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="no-print flex flex-wrap gap-3 justify-between items-center">
        <div className="flex gap-3 items-center">
          <PrintButton title="Liste des Contrats" total={total} />
          <select
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
            className="input-field w-48"
          >
            <option value="">Tous statuts</option>
            <option value="En_cours">En cours</option>
            <option value="Terminé">Terminé</option>
            <option value="Annulé">Annulé</option>
          </select>
        </div>
        <button onClick={() => navigate('/contrats/new')} className="btn-primary flex items-center gap-2">
          <RiAddLine /> Nouveau contrat
        </button>
      </div>

      {/* Print wrapper */}
      <div className="print-wrapper">
        <div className="print-header hidden" style={{ marginBottom: 20 }}>
          <PrintHeaderRow />
          <h2 style={{ textAlign: 'center', fontSize: 16, borderBottom: '2px solid #1a3a6e', paddingBottom: 6, margin: '16px 0 8px' }}>
            Liste des Contrats — {new Date().toLocaleDateString('fr-FR')}
          </h2>
          <p style={{ textAlign: 'center', fontSize: 12 }}>Total : {total} contrat{total > 1 ? 's' : ''}</p>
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
            expandedRowKey={(row) => expandedCont === row.Num_cont}
            expandedRowContent={(row) => (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded m-2 shadow-inner">
                <div className="flex justify-between items-center mb-2 border-b pb-1">
                  <h4 className="text-sm font-bold text-slate-700">
                    Historique des Paiements (Contrat #{row.Num_cont})
                  </h4>
                </div>
                {loadingPaiements ? (
                  <Spinner size="sm" />
                ) : paiements.length > 0 ? (
                  <table className="w-full text-xs text-left bg-white rounded border overflow-hidden">
                    <thead className="bg-slate-100 text-slate-600">
                      <tr>
                        <th className="p-2 font-semibold">N° Paiement</th>
                        <th className="p-2 font-semibold">Montant</th>
                        <th className="p-2 font-semibold">Mode</th>
                        <th className="p-2 font-semibold">Date</th>
                        <th className="p-2 font-semibold">Quittance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paiements.map((p, idx) => (
                        <tr key={p.Num_paie || idx} className="border-t border-slate-100">
                          <td className="p-2">#{p.Num_paie}</td>
                          <td className="p-2">{Number(p.Montant).toLocaleString('fr-MA')} MAD</td>
                          <td className="p-2">
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-[10px] font-medium">
                              {p.Mode_paiement?.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="p-2">{p.Date_paiement || '—'}</td>
                          <td className="p-2">{p.Quittance || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-xs text-slate-500 italic">Aucun paiement enregistré pour ce contrat.</p>
                )}
              </div>
            )}
            actions={(row) => (
              <div className="flex justify-end gap-2 items-center">
                <button onClick={() => toggleExpand(row.Num_cont)} className="no-print text-slate-500 hover:text-slate-800 p-1 bg-slate-100 rounded" title="Voir les paiements">
                  {expandedCont === row.Num_cont ? <RiArrowUpSLine /> : <RiArrowDownSLine />}
                </button>
                <button
                  onClick={() => window.open(`/contrat/print/${row.Num_cont}`, '_blank')}
                  className="no-print text-green-600 hover:text-green-800 p-1"
                  title="Imprimer le contrat"
                >
                  <RiPrinterLine />
                </button>
                <button onClick={() => navigate(`/contrats/${row.Num_cont}/edit`)} className="no-print text-blue-600 hover:text-blue-800 p-1">
                  <RiEditLine />
                </button>
                <button onClick={() => handleDelete(row.Num_cont)} className="no-print text-red-500 hover:text-red-700 p-1">
                  <RiDeleteBin6Line />
                </button>
              </div>
            )}
          />
        </div>
      </div>
    </div>
  );
};

export default ContratList;
