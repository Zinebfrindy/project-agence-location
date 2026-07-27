import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import toast from 'react-hot-toast';
import { RiAddLine, RiEditLine, RiDeleteBin6Line, RiSearchLine, RiEyeLine, RiPrinterLine } from 'react-icons/ri';

import PrintButton from '../../components/PrintButton';
import { PrintHeaderRow } from '../../components/BrandHeader';
import { fmtDate } from '../../utils/fmtDate';

const EMPTY = {
  type: 'client',
  Nom: '', Prenom: '', Date_naiss: '', Tel: '', Adresse: '',
  Num_piece: '', Type_piece: '', Num_permis: '', Date_exp_permis: '',
};

const CLIENT_TYPE_OPTIONS = [
  { value: 'client',             label: 'Client' },
  { value: 'second_conducteur',  label: 'Second conducteur' },
];

const TYPE_OPTIONS = [
  { value: 'CIN', label: 'CIN' },
  { value: 'Passeport', label: 'Passeport' },
  { value: 'Carte_sejour', label: 'Carte de séjour' },
];

const ID_FORMATS = {
  CIN:          { pattern: /^[A-Za-z]{1,2}\d{5,6}$/,  hint: '1-2 lettres + 5-6 chiffres (ex: A123456)' },
  Passeport:    { pattern: /^[A-Za-z]{2}\d{6,7}$/,    hint: '2 lettres + 6-7 chiffres (ex: AB123456)' },
  Carte_sejour: { pattern: /^[A-Za-z0-9\-]{5,15}$/,   hint: '5-15 caractères alphanumériques' },
};

const isAtLeast18 = (dateStr) => {
  if (!dateStr) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dob = new Date(y, m - 1, d);
  const minDate = new Date();
  minDate.setFullYear(minDate.getFullYear() - 18);
  return dob <= minDate;
};

const printClientCard = (client, fmtDateFn) => {
  const NAVY = '#041530';
  // Inline SVG for the car logo (same as BrandHeader component)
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
  w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Client</title>
  <style>
    @page { size: A4; margin: 16mm 20mm; }
    * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; max-width: 780px; margin: 0 auto; color: #000; font-size: 10pt; background: #fff; display: flex; flex-direction: column; min-height: 98vh; }
    /* --- HEADER --- */
    .brand-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
    .brand-left { display: flex; flex-direction: column; align-items: center; min-width: 200px; }
    .brand-name { color: ${NAVY}; font-size: 18px; font-weight: 900; letter-spacing: 0.5px; margin-top: -8px; font-family: sans-serif; }
    .brand-right { text-align: center; color: #000; font-size: 11px; font-weight: bold; font-family: serif; }
    .brand-right p { margin: 0 0 6px 0; }
    .brand-right .contact { font-style: italic; font-weight: normal; color: #2b7a9f; }
    .brand-right .contact b { color: #000; font-style: normal; font-weight: bold; }
    /* --- TITLE BAR --- */
    .title-bar { border: 2px solid ${NAVY}; padding: 5px 18px; font-weight: bold; font-size: 13px; color: ${NAVY}; text-align: center; display: inline-block; margin-bottom: 4px; }
    .title-wrap { text-align: center; margin-bottom: 8px; }
    .title-sub { font-size: 10px; margin-top: 4px; }
    hr.navy { border: none; border-top: 2px solid ${NAVY}; margin: 4px 0 8px; }
    /* --- SECTION --- */
    .section-title { background: ${NAVY}; color: #fff; text-align: center; padding: 3px 6px; font-weight: bold; font-size: 11px; margin: 8px 0 6px; letter-spacing: 0.5px; }
    /* --- GRID --- */
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 20px; padding: 0 4px; }
    .info-row { display: flex; gap: 4px; margin-bottom: 2px; }
    .info-label { font-weight: bold; font-size: 10px; white-space: nowrap; }
    .info-value { font-size: 10px; border-bottom: 1px solid #888; flex: 1; min-width: 60px; }
    .full-col { grid-column: 1 / -1; }
    /* --- FOOTER --- */
    .print-footer { margin-top: auto; border-top: 2px solid ${NAVY}; padding-top: 6px; text-align: center; font-size: 8px; color: #444; padding-bottom: 10px; }
  </style>
  </head><body>

  <!-- HEADER -->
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
  <hr class="navy" />

  <!-- TITLE -->
  <div class="title-wrap">
    <div class="title-bar">FICHE CLIENT</div>
    <div class="title-sub"><strong>Ref. :</strong> #${client.Id_client} &nbsp; <strong>Édité le :</strong> ${new Date().toLocaleDateString('fr-FR')}</div>
  </div>

  <!-- CLIENT INFO -->
  <div class="section-title">INFORMATIONS DU CLIENT</div>
  <div class="info-grid">
    <div class="info-row"><span class="info-label">Nom et Prénom :</span><span class="info-value">${client.Prenom} ${client.Nom}</span></div>
    <div class="info-row"><span class="info-label">Téléphone :</span><span class="info-value">${client.Tel}</span></div>
    <div class="info-row"><span class="info-label">Date de naissance :</span><span class="info-value">${fmtDateFn(client.Date_naiss)}</span></div>
    <div class="info-row"><span class="info-label">Type de pièce :</span><span class="info-value">${client.Type_piece}</span></div>
    <div class="info-row full-col"><span class="info-label">Adresse :</span><span class="info-value">${client.Adresse || '—'}</span></div>
  </div>

  <!-- PERMIS INFO -->
  <div class="section-title">INFORMATIONS PERMIS & PIÈCE D'IDENTITÉ</div>
  <div class="info-grid">
    <div class="info-row"><span class="info-label">N° Pièce d'identité :</span><span class="info-value">${client.Num_piece}</span></div>
    <div class="info-row"><span class="info-label">N° de Permis :</span><span class="info-value">${client.Num_permis || '—'}</span></div>
    <div class="info-row"><span class="info-label">Permis expire le :</span><span class="info-value">${fmtDateFn(client.Date_exp_permis)}</span></div>
  </div>

  <!-- FOOTER -->
  <div class="print-footer">
    ABOUELKACIM CAR &middot; Nouaceur - Casablanca<br />
    TEL: 022-53-87-17 / 0808528520 &middot; E-MAIL: location.abouelkacim.car@gmail.com
  </div>

  <script>window.onload=()=>{window.print();setTimeout(()=>window.close(),500);}<\/script>
  </body></html>`);
  w.document.close();
};



const ClientList = () => {
  const today = new Date().toISOString().split('T')[0];
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');  // '' | 'client' | 'second_conducteur'

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const typeParam = typeFilter ? `&type=${typeFilter}` : '';
      const r = await api.get(`/clients?page=${page}&limit=10${typeParam}`);
      let rows = r.data.data.rows;
      if (search) {
        const q = search.toLowerCase();
        rows = rows.filter(
          (c) => `${c.Nom} ${c.Prenom}`.toLowerCase().includes(q) || c.Tel?.includes(q)
        );
      }
      setData(rows);
      setTotal(r.data.data.total);
    } finally { setLoading(false); }
  }, [page, search, typeFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Normalize MySQL ISO date strings to YYYY-MM-DD for <input type="date"> values
  const normalizeDate = (d) => d ? new Date(d).toISOString().split('T')[0] : '';

  const openView = (row) => setViewing(row);
  const openNew = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (row) => {
    setEditing(row);
    setForm({
      ...row,
      type: row.type || 'client',
      Date_naiss:      normalizeDate(row.Date_naiss),
      Date_exp_permis: normalizeDate(row.Date_exp_permis),
    });
    setModal(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    // Age validation (18+)
    if (!isAtLeast18(form.Date_naiss)) {
      toast.error('Le client doit avoir au moins 18 ans.');
      setSaving(false);
      return;
      setSaving(false); return;
    }
    if (form.Type_piece && form.Num_piece) {
      const rule = ID_FORMATS[form.Type_piece];
      if (rule && !rule.pattern.test(form.Num_piece.trim())) {
        toast.error(`Format N° pièce invalide (${form.Type_piece}): ${rule.hint}`);
        setSaving(false); return;
      }
    }
    try {
      if (editing) {
        await api.put(`/clients/${editing.Id_client}`, form);
        toast.success('Client mis à jour.');
      } else {
        await api.post('/clients', form);
        toast.success('Client créé.');
      }
      setModal(false);
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce client ?')) return;
    try {
      await api.delete(`/clients/${id}`);
      toast.success('Client supprimé.');
      fetchData();
    } catch {
      toast.error('Impossible de supprimer.');
    }
  };

  const columns = [
    { key: 'Id_client', label: 'ID' },
    {
      key: 'type',
      label: 'Type',
      render: (r) => r.type === 'second_conducteur'
        ? <span style={{background:'#7c3aed',color:'#fff',borderRadius:6,padding:'2px 8px',fontSize:11,fontWeight:600,whiteSpace:'nowrap'}}>2ème Conducteur</span>
        : <span style={{background:'#0369a1',color:'#fff',borderRadius:6,padding:'2px 8px',fontSize:11,fontWeight:600}}>Client</span>,
    },
    { key: 'Nom',    label: 'Nom',    render: (r) => `${r.Prenom} ${r.Nom}` },
    { key: 'Tel',    label: 'Tél.' },
    { key: 'Type_piece',label: 'Pièce' },
    { key: 'Num_permis', label: 'Permis' },
    { key: 'Date_exp_permis', label: 'Expiration permis', render: (r) => fmtDate(r.Date_exp_permis) },
  ];

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
        <div className="flex gap-3 items-center w-full sm:w-auto">
          <PrintButton title="Liste des Clients" total={total} />
          <div className="relative flex-1 sm:w-64">
            <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Chercher un client..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="input-field pl-9 w-full"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Type filter tabs */}
          {[{val:'', label:'Tous'},{val:'client', label:'Clients'},{val:'second_conducteur', label:'2ème Conducteurs'}].map(opt => (
            <button
              key={opt.val}
              onClick={() => { setTypeFilter(opt.val); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                typeFilter === opt.val
                  ? 'bg-blue-600 text-white border-blue-600 shadow'
                  : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-blue-400'
              }`}
            >{opt.label}</button>
          ))}
          <button onClick={openNew} className="btn-primary flex items-center gap-2">
            <RiAddLine /> Nouveau client
          </button>
        </div>
      </div>

      <div className="print-wrapper">
        <div className="print-header hidden" style={{ marginBottom: 20 }}>
          <PrintHeaderRow />
          <h2 style={{ textAlign: 'center', fontSize: 16, borderBottom: '2px solid #1a3a6e', paddingBottom: 6, margin: '16px 0 8px' }}>
            Liste des Clients — {new Date().toLocaleDateString('fr-FR')}
          </h2>
          <p style={{ textAlign: 'center', fontSize: 12 }}>Total : {total} client{total > 1 ? 's' : ''}</p>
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
                <button onClick={() => openView(row)} className="no-print text-emerald-600 hover:text-emerald-800 p-1" title="Voir détails">
                  <RiEyeLine />
                </button>
                <button onClick={() => openEdit(row)} className="no-print text-blue-600 hover:text-blue-800 p-1" title="Modifier">
                  <RiEditLine />
                </button>
                <button onClick={() => handleDelete(row.Id_client)} className="no-print text-red-500 hover:text-red-700 p-1" title="Supprimer">
                  <RiDeleteBin6Line />
                </button>
                <button onClick={() => printClientCard(row, fmtDate)} className="no-print text-purple-600 hover:text-purple-800 p-1" title="Imprimer fiche client">
                  <RiPrinterLine />
                </button>
              </>
            )}
          />
        </div>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Modifier client' : 'Nouveau client'} size="lg">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* ── Type selector ── */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wide">
              Type
            </label>
            <div className="flex gap-3">
              {CLIENT_TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...EMPTY, type: opt.value })}
                  className={`flex-1 py-2 px-4 rounded-lg border-2 text-sm font-medium transition-all ${
                    form.type === opt.value
                      ? 'border-blue-600 bg-blue-600 text-white shadow-md'
                      : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* ── Common fields ── */}
          <FormInput label="Nom" name="Nom" value={form.Nom} onChange={handleChange} required />
          <FormInput label="Prénom" name="Prenom" value={form.Prenom} onChange={handleChange} required />
          <FormInput label="Date naissance" name="Date_naiss" type="date" value={form.Date_naiss} onChange={handleChange} required />
          <FormInput label="Téléphone" name="Tel" value={form.Tel} onChange={handleChange} required />
          <FormInput label="Adresse" name="Adresse" value={form.Adresse} onChange={handleChange} required />
          <FormInput label="Type de pièce" name="Type_piece" value={form.Type_piece} onChange={handleChange} options={TYPE_OPTIONS} required />
          <div className="flex flex-col gap-1">
            <FormInput label="N° pièce" name="Num_piece" value={form.Num_piece} onChange={handleChange} required />
            {form.Type_piece && ID_FORMATS[form.Type_piece] && (
              <p className="text-xs text-blue-500 mt-0.5">📋 {ID_FORMATS[form.Type_piece].hint}</p>
            )}
          </div>

          {/* ── Permis fields (both types) ── */}
          <FormInput label="N° permis" name="Num_permis" value={form.Num_permis || ''} onChange={handleChange} required />
          <FormInput label="Expiration permis" name="Date_exp_permis" type="date" value={form.Date_exp_permis || ''} onChange={handleChange} required min={today} />

          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
          </div>
        </form>
      </Modal>

      {/* Info Modal */}
      <Modal isOpen={!!viewing} onClose={() => setViewing(null)} title="Informations Client" size="md">
        {viewing && (
          <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
            <div className="grid grid-cols-2 gap-4 bg-slate-100 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700/50">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">ID Client</p>
                <p className="font-medium text-slate-900 dark:text-white">{viewing.Id_client}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Nom complet</p>
                <p className="font-medium text-slate-900 dark:text-white">{viewing.Prenom} {viewing.Nom}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Date de naissance</p>
                <p className="font-medium text-slate-900 dark:text-white">{fmtDate(viewing.Date_naiss)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Téléphone</p>
                <p className="font-medium text-slate-900 dark:text-white">{viewing.Tel}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Adresse</p>
                <p className="font-medium text-slate-900 dark:text-white">{viewing.Adresse}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Type de pièce</p>
                <p className="font-medium text-slate-900 dark:text-white">{viewing.Type_piece}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">N° pièce</p>
                <p className="font-medium text-slate-900 dark:text-white">{viewing.Num_piece}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">N° permis</p>
                <p className="font-medium text-slate-900 dark:text-white">{viewing.Num_permis || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Expiration permis</p>
                <p className="font-medium text-slate-900 dark:text-white">{fmtDate(viewing.Date_exp_permis)}</p>
              </div>
            </div>
            
            <div className="flex justify-end pt-2">
              <button type="button" onClick={() => setViewing(null)} className="btn-secondary">Fermer</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ClientList;