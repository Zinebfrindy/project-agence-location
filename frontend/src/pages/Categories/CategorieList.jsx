import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import PrintButton from '../../components/PrintButton';
import { PrintHeaderRow } from '../../components/BrandHeader';
import toast from 'react-hot-toast';
import { RiAddLine, RiEditLine, RiDeleteBin6Line, RiPrinterLine } from 'react-icons/ri';
import CategorieForm from './CategorieForm';
import { openPrintCard } from '../../utils/printCard';

const CategorieList = () => {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/categories?page=${page}&limit=10`);
      setData(res.data.data.rows);
      setTotal(res.data.data.total);
    } catch (err) {
      toast.error('Erreur de chargement des catégories');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const handleDelete = async (id) => {
    if (window.confirm('Confirmer la suppression ?')) {
      try {
        await api.delete(`/categories/${id}`);
        toast.success('Catégorie supprimée');
        fetchCategories();
      } catch (err) {
        toast.error('Impossible de supprimer la catégorie (elle est sûrement utilisée)');
      }
    }
  };

  const columns = [
    { key: 'Ref_cat', label: 'Référence' },
    { key: 'Nom', label: 'Nom de la catégorie' },
    { key: 'Prix_jours', label: 'Prix par jour', render: (row) => `${Number(row.Prix_jours).toFixed(2)} MAD` },
  ];

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        {/* Print button hides rest */}
        <div className="flex gap-2 w-full sm:w-auto">
          <PrintButton />
          <button
            onClick={() => { setEditingItem(null); setModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 w-full sm:w-auto justify-center"
          >
            <RiAddLine /> Ajouter
          </button>
        </div>
      </div>

      <div className="print-wrapper">
        <div className="print-header hidden" style={{ marginBottom: 20 }}>
          <PrintHeaderRow />
          <h2 style={{ textAlign: 'center', fontSize: 16, borderBottom: '2px solid #1a3a6e', paddingBottom: 6, margin: '16px 0 8px' }}>
            Liste des Catégories — {new Date().toLocaleDateString('fr-FR')}
          </h2>
          <p style={{ textAlign: 'center', fontSize: 12 }}>Total : {total} catégorie{total > 1 ? 's' : ''}</p>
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
                <button
                  onClick={() => {
                    const body = `
                      <div class="title-wrap"><div class="title-bar">FICHE CATÉGORIE</div>
                      <div class="title-sub"><strong>Ref. :</strong> ${row.Ref_cat} &nbsp; <strong>Édité le :</strong> ${new Date().toLocaleDateString('fr-FR')}</div></div>
                      <div class="section-title">INFORMATIONS DE LA CATÉGORIE</div>
                      <div class="info-grid">
                        <div class="info-row"><span class="info-label">Référence :</span><span class="info-value">${row.Ref_cat}</span></div>
                        <div class="info-row"><span class="info-label">Nom :</span><span class="info-value">${row.Nom}</span></div>
                        <div class="info-row"><span class="info-label">Prix par jour :</span><span class="info-value">${Number(row.Prix_jours).toFixed(2)} MAD</span></div>
                      </div>
                      <div style="margin-top:30px;display:grid;grid-template-columns:1fr 1fr;gap:20px;text-align:center">
                        <div><div style="border-top:1px solid #444;padding-top:6px;font-size:9px;margin-top:40px">Signature du responsable</div></div>
                        <div><div style="border-top:1px solid #444;padding-top:6px;font-size:9px;margin-top:40px">Cachet ABOUELKACIM CAR</div></div>
                      </div>`;
                    openPrintCard('Fiche Catégorie', body);
                  }}
                  className="no-print text-purple-600 hover:text-purple-800 p-1"
                  title="Imprimer"
                >
                  <RiPrinterLine />
                </button>
                <button
                  onClick={() => { setEditingItem(row); setModalOpen(true); }}
                  className="no-print text-blue-600 hover:text-blue-800 p-1"
                >
                  <RiEditLine />
                </button>
                <button
                  onClick={() => handleDelete(row.Ref_cat)}
                  className="no-print text-red-500 hover:text-red-700 p-1"
                >
                  <RiDeleteBin6Line />
                </button>
              </>
            )}
          />
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
      >
        <CategorieForm
          open={modalOpen}
          initialData={editingItem}
          onClose={() => setModalOpen(false)}
          onSave={() => { setModalOpen(false); fetchCategories(); }}
        />
      </Modal>
    </div>
  );
};

export default CategorieList;
