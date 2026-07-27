import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axios';
import FormInput from '../../components/FormInput';
import Spinner from '../../components/Spinner';
import toast from 'react-hot-toast';
import { RiArrowLeftLine } from 'react-icons/ri';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const today = new Date().toISOString().split('T')[0];
const AGENCE_ADRESSE = 'Nouaceur - Casablanca';

const EMPTY = {
  Date_dep: today, H_dep: '08:00', Lieu_dep: AGENCE_ADRESSE,
  Date_rtr: '', H_rtr: '08:00', Lieu_rtr: '',
  Km_auto: '', Duree: '', Montant_ht: '', TVA: 20,
  TTC: '', Avance: '', Reste: '',
  Obs_dep: '', Obs_rtr: '', Statut: 'En_cours',
  Id_user: '', Id_client: '', Id_veh: '', Id_second: '',
};

/** Small read-only info card shown below a dropdown when a value is selected */
const InfoCard = ({ rows }) => (
  <div className="mt-1 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-slate-700 space-y-0.5">
    {rows.map(([label, value]) =>
      value ? (
        <div key={label} className="flex gap-1">
          <span className="font-semibold text-slate-500 whitespace-nowrap">{label}:</span>
          <span>{value}</span>
        </div>
      ) : null
    )}
  </div>
);

const EMPTY_SECOND = {
  Nom: '', Prenom: '', Tel: '', Num_piece: '', Num_permis: '',
};

const EMPTY_ETAT = {
  Type_etat: 'Départ', Niveau_carburant: 'Plein', Etat_pneus: 'Bon', 
  Carrosserie: 'Bon', Vitres: 'Bon', Interieur: 'Bon',
  Roue_secours: 1, Observation: '', Decision_circulation: 'Apte'
};

const EMPTY_RETOUR_ETAT = {
  Niveau_carburant: 'Plein', Etat_pneus: 'Bon',
  Carrosserie: 'Bon', Vitres: 'Bon', Interieur: 'Bon',
  Roue_secours: 1, Observation: '', Decision_circulation: 'Apte', Km: ''
};

const STATUT_OPTIONS = [
  { value: 'En_cours',   label: 'En cours' },
  { value: 'Terminé',    label: 'Terminé' },
  { value: 'Annulé',     label: 'Annulé' },
];



const ContratForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState(EMPTY);
  const [newSecondDriver, setNewSecondDriver] = useState(EMPTY_SECOND);
  const [newEtat, setNewEtat] = useState(EMPTY_ETAT);
  const [depEtatId, setDepEtatId] = useState(null);
  const [retourEtat, setRetourEtat] = useState(EMPTY_RETOUR_ETAT);
  const [retourEtatId, setRetourEtatId] = useState(null);
  const [clients, setClients] = useState([]);
  const [vehicules, setVehicules] = useState([]);
  const [users, setUsers] = useState([]);
  const [seconds, setSeconds] = useState([]);
  // Full raw objects for info panels
  const [clientsData, setClientsData] = useState([]);
  const [vehiculesData, setVehiculesData] = useState([]);
  const [usersData, setUsersData] = useState([]);
  const [secondsData, setSecondsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [excludeIntervals, setExcludeIntervals] = useState([]);

  const loadDropdowns = useCallback(async () => {
    try {
      const [c, v, u, s, sc] = await Promise.all([
        api.get('/clients?limit=200&type=client'),
        api.get('/vehicules?limit=200'),
        api.get('/utilisateurs?limit=200'),
        api.get('/second-conducteurs?limit=200'),
        api.get('/clients?limit=200&type=second_conducteur'),  // clients registered as 2nd drivers
      ]);
      const clientRows = c.data.data.rows;
      const vehicRows  = v.data.data.rows;
      const userRows   = u.data.data.rows;
      const secRows    = s.data.data.rows;
      const scClientRows = sc.data.data.rows; // second_conducteur typed clients
      setClientsData(clientRows);
      setVehiculesData(vehicRows);
      setUsersData(userRows);
      setSecondsData([...secRows, ...scClientRows.map(r => ({ ...r, _fromClient: true }))]);
      setClients(clientRows.map((r) => ({ value: r.Id_client, label: `${r.Prenom} ${r.Nom} – ${r.Tel}` })));
      setVehicules(vehicRows.map((r) => ({ value: r.Id_veh, label: `${r.Marque} ${r.Modele} – ${r.Immatr} (${r.Prix_jours} MAD/j)` })));
      setUsers(userRows.map((r) => ({ value: r.Id_user, label: `${r.Prenom} ${r.Nom}` })));
      // Merge both sources into the seconds dropdown; prefix client-sourced with 'client_'
      const secOptions = [
        ...secRows.map((r) => ({ value: String(r.Id_second), label: `${r.Prenom} ${r.Nom} – ${r.Tel}` })),
        ...scClientRows.map((r) => ({ value: `client_${r.Id_client}`, label: `${r.Prenom} ${r.Nom} – ${r.Tel}` })),
      ];
      setSeconds(secOptions);
    } catch {}
  }, []);

  const loadContrat = useCallback(async () => {
    if (!isEdit) return;
    try {
      const r = await api.get(`/contrats/${id}`);
      const c = r.data.data;
      // Format dates: MySQL may return ISO strings like "2026-04-01T00:00:00.000Z"
      const fmtDate = (d) => d ? new Date(d).toISOString().split('T')[0] : '';
      setForm({
        ...c,
        Date_dep: fmtDate(c.Date_dep),
        Date_rtr: fmtDate(c.Date_rtr),
        H_dep: c.H_dep?.slice(0, 5) || '08:00',
        H_rtr: c.H_rtr?.slice(0, 5) || '08:00',
        Id_second: c.Id_second || '',
      });
      // Load existing Départ état if it exists
      if (c.Dep_id_etat) {
        setDepEtatId(c.Dep_id_etat);
        setNewEtat({
          Type_etat: 'Départ',
          Niveau_carburant: c.Niveau_carburant || 'Plein',
          Etat_pneus:       c.Etat_pneus    || 'Bon',
          Carrosserie:      c.Carrosserie   || 'Bon',
          Vitres:           c.Vitres        || 'Bon',
          Interieur:        c.Interieur     || 'Bon',
          Roue_secours:     c.Roue_secours ?? 1,
          Decision_circulation: c.Decision_circulation || 'Apte',
          Observation:      c.Observation || '',
        });
      }
      // Load existing Retour état if it exists
      if (c.Rtr_id_etat) {
        setRetourEtatId(c.Rtr_id_etat);
        setRetourEtat({
          Niveau_carburant: c.Rtr_carburant || 'Plein',
          Etat_pneus:       c.Rtr_pneus    || 'Bon',
          Carrosserie:      c.Rtr_carrosserie || 'Bon',
          Vitres:           c.Rtr_vitres   || 'Bon',
          Interieur:        c.Rtr_interieur || 'Bon',
          Roue_secours:     c.Rtr_roue_secours ?? 1,
          Decision_circulation: c.Rtr_decision || 'Apte',
          Observation:      c.Rtr_observation || '',
          Km:               c.Rtr_km || '',
        });
      }
    } catch { toast.error('Contrat introuvable.'); navigate('/contrats'); }
  }, [id, isEdit, navigate]);

  useEffect(() => {
    Promise.all([loadDropdowns(), loadContrat()]).finally(() => setLoading(false));
  }, [loadDropdowns, loadContrat]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };

      // Auto-calculate Duree
      if (name === 'Date_dep' || name === 'Date_rtr') {
        if (updated.Date_dep && updated.Date_rtr) {
          const diff = Math.ceil(
            (new Date(updated.Date_rtr) - new Date(updated.Date_dep)) / 86400000
          );
          updated.Duree = diff > 0 ? diff : '';
          // Cascade: also recalculate price if vehicle is already selected
          if (updated.Duree && updated.Id_veh) {
            const veh = vehiculesData.find((v) => String(v.Id_veh) === String(updated.Id_veh));
            if (veh) {
              updated.Montant_ht = (parseFloat(veh.Prix_jours) * updated.Duree).toFixed(2);
              const tva = parseFloat(updated.TVA) || 0;
              updated.TTC = (parseFloat(updated.Montant_ht) * (1 + tva / 100)).toFixed(2);
              updated.Reste = (parseFloat(updated.TTC) - (parseFloat(updated.Avance) || 0)).toFixed(2);
            }
          }
        }
      }

      // Auto-calculate Montant_ht from vehicle price (use raw data, not regex)
      if (name === 'Id_veh' && updated.Duree) {
        const veh = vehiculesData.find((v) => String(v.Id_veh) === String(value));
        if (veh) {
          updated.Montant_ht = (parseFloat(veh.Prix_jours) * parseInt(updated.Duree)).toFixed(2);
          // Also recalculate TTC and Reste
          const tva = parseFloat(updated.TVA) || 0;
          updated.TTC = (parseFloat(updated.Montant_ht) * (1 + tva / 100)).toFixed(2);
          updated.Reste = (parseFloat(updated.TTC) - (parseFloat(updated.Avance) || 0)).toFixed(2);
        }
      }
      // Auto-fill Km départ and available dates when vehicle is selected
      if (name === 'Id_veh') {
        const veh = vehiculesData.find((v) => String(v.Id_veh) === String(value));
        if (veh && veh.Km_actuel != null) {
          updated.Km_auto = veh.Km_actuel;
        }
        
        // Calculate excluded intervals and auto-fill next available date if car is currently reserved
        api.get('/contrats/vehicule/' + value).then((res) => {
          const contrats = res.data.data.filter(c => c.Statut !== 'Terminé' && c.Statut !== 'Annulé' && (!isEdit || c.Num_cont !== parseInt(id)));
          
          // Set disabled date ranges for the calendar
          const intervals = contrats.map(c => ({
            start: new Date(c.Date_dep),
            end: new Date(c.Date_rtr)
          }));
          setExcludeIntervals(intervals);

          if (contrats.length > 0) {
            let latest = contrats[0];
            for (let i = 1; i < contrats.length; i++) {
              const latestD = new Date(`${new Date(latest.Date_rtr).toISOString().split('T')[0]}T${latest.H_rtr || '00:00'}:00`);
              const currD = new Date(`${new Date(contrats[i].Date_rtr).toISOString().split('T')[0]}T${contrats[i].H_rtr || '00:00'}:00`);
              if (currD > latestD) latest = contrats[i];
            }
            const lDateStr = new Date(latest.Date_rtr).toISOString().split('T')[0];
            const lTimeStr = latest.H_rtr ? latest.H_rtr.slice(0, 5) : '08:00';
            
            setForm(prev => {
              const d1 = new Date(`${lDateStr}T${lTimeStr}:00`);
              const currentInput = new Date(`${prev.Date_dep}T${prev.H_dep || '08:00'}:00`);
              // Shift if the requested start overlaps or is before the end of the previous contract
              if (d1 >= currentInput && prev.Date_dep !== lDateStr) {
                // Safely show toast exactly once
                setTimeout(() => {
                  toast.dismiss('veh-reserved');
                  toast.success(`Ce véhicule est réservé. La date de départ a été ajustée au ${lDateStr} à ${lTimeStr}`, { id: 'veh-reserved' });
                }, 0);
                
                const newForm = { ...prev, Date_dep: lDateStr, H_dep: lTimeStr };
                if (newForm.Date_dep && newForm.Date_rtr) {
                  const diff = Math.ceil((new Date(newForm.Date_rtr) - new Date(newForm.Date_dep)) / 86400000);
                  newForm.Duree = diff > 0 ? diff : '';
                  if (newForm.Duree && newForm.Id_veh) {
                    const v = vehiculesData.find((vx) => String(vx.Id_veh) === String(newForm.Id_veh));
                    if (v) {
                      newForm.Montant_ht = (parseFloat(v.Prix_jours) * newForm.Duree).toFixed(2);
                      const tva = parseFloat(newForm.TVA) || 0;
                      newForm.TTC = (parseFloat(newForm.Montant_ht) * (1 + tva / 100)).toFixed(2);
                      newForm.Reste = (parseFloat(newForm.TTC) - (parseFloat(newForm.Avance) || 0)).toFixed(2);
                    }
                  }
                }
                return newForm;
              }
              return prev;
            });
          }
        });
      }
      if (name === 'Duree' && updated.Id_veh) {
        const veh = vehiculesData.find((v) => String(v.Id_veh) === String(updated.Id_veh));
        if (veh) {
          updated.Montant_ht = (parseFloat(veh.Prix_jours) * parseInt(value)).toFixed(2);
          // Also recalculate TTC and Reste
          const tva = parseFloat(updated.TVA) || 0;
          updated.TTC = (parseFloat(updated.Montant_ht) * (1 + tva / 100)).toFixed(2);
          updated.Reste = (parseFloat(updated.TTC) - (parseFloat(updated.Avance) || 0)).toFixed(2);
        }
      }

      // Auto-calculate TTC
      if (name === 'Montant_ht' || name === 'TVA') {
        const ht  = parseFloat(name === 'Montant_ht' ? value : updated.Montant_ht) || 0;
        const tva = parseFloat(name === 'TVA' ? value : updated.TVA) || 0;
        updated.TTC = (ht * (1 + tva / 100)).toFixed(2);
      }

      // Auto-calculate Reste
      if (name === 'Avance' || name === 'TTC' || name === 'Montant_ht' || name === 'TVA') {
        const ttc  = parseFloat(updated.TTC) || 0;
        const avance = parseFloat(name === 'Avance' ? value : updated.Avance) || 0;
        updated.Reste = (ttc - avance).toFixed(2);
      }

      return updated;
    });
  };

  const handleDateChange = (name, date) => {
    if (!date) return;
    // Format to local date string YYYY-MM-DD safely
    const formattedDate = date.toLocaleDateString('en-CA'); // en-CA gives YYYY-MM-DD
    handleChange({ target: { name, value: formattedDate } });
  };

  const handleSecondDriverChange = (e) => {
    setNewSecondDriver({ ...newSecondDriver, [e.target.name]: e.target.value });
    // If they start typing a new driver, clear the dropdown selection to avoid confusion
    if (form.Id_second) setForm({ ...form, Id_second: '' });
  };

  const handleEtatChange = (e) => {
    setNewEtat({ ...newEtat, [e.target.name]: e.target.value });
  };

  const handleRetourEtatChange = (e) => {
    setRetourEtat({ ...retourEtat, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    // Validate License expiration date (Client)
    if (form.Id_client && form.Date_rtr) {
      const client = clientsData.find(c => String(c.Id_client) === String(form.Id_client));
      if (client && client.Date_exp_permis) {
        if (new Date(client.Date_exp_permis) < new Date(form.Date_rtr)) {
          toast.error("Le permis du client principal expire avant la fin du contrat !");
          setSaving(false); return;
        }
      }
    }

    // Validate License expiration date (Second Driver - if existing selected)
    if (form.Id_second && form.Date_rtr) {
      // Find from merged secondsData (both Second_conducteur rows and _fromClient rows)
      const isClientSource = String(form.Id_second).startsWith('client_');
      let second;
      if (isClientSource) {
        const clientId = String(form.Id_second).replace('client_', '');
        second = secondsData.find(s => s._fromClient && String(s.Id_client) === clientId);
      } else {
        second = secondsData.find(s => !s._fromClient && String(s.Id_second) === String(form.Id_second));
      }
      if (second && second.Date_exp_permis) {
         if (new Date(second.Date_exp_permis) < new Date(form.Date_rtr)) {
            toast.error("Le permis du 2ème conducteur expire avant la fin du contrat !");
            setSaving(false); return;
         }
      }
    }

    try {
      let finalIdSecond = form.Id_second || null;

      // If a client-sourced second conductor was chosen, upsert them into Second_conducteur table
      if (String(form.Id_second).startsWith('client_')) {
        const clientId = String(form.Id_second).replace('client_', '');
        const clientRow = secondsData.find(s => s._fromClient && String(s.Id_client) === clientId);
        if (clientRow) {
          const upsertRes = await api.post('/second-conducteurs/upsert', {
            Nom: clientRow.Nom,
            Prenom: clientRow.Prenom,
            Date_naiss: clientRow.Date_naiss ? new Date(clientRow.Date_naiss).toISOString().split('T')[0] : '',
            Num_piece: clientRow.Num_piece,
            Type_piece: clientRow.Type_piece,
            Num_permis: clientRow.Num_permis,
            Date_exp_permis: clientRow.Date_exp_permis ? new Date(clientRow.Date_exp_permis).toISOString().split('T')[0] : '',
            Tel: clientRow.Tel,
            Adresse: clientRow.Adresse || '',
          });
          finalIdSecond = upsertRes.data.data.id;
        }
      } else if (newSecondDriver.Nom) {
        const secRes = await api.post('/second-conducteurs', newSecondDriver);
        finalIdSecond = secRes.data.data.id;
      }

      const payload = { ...form, Id_second: finalIdSecond };
      if (isEdit) {
        await api.put(`/contrats/${id}`, payload);

        // Save Départ état
        const depPayload = { ...newEtat, Type_etat: 'Départ', Km: form.Km_auto || 0, Num_cont: id };
        if (depEtatId) {
          await api.put(`/etat-vehicules/${depEtatId}`, depPayload).catch(() => {});
        } else {
          await api.post('/etat-vehicules', depPayload).catch(() => {});
        }

        // Save Retour état
        const retourPayload = { ...retourEtat, Type_etat: 'Retour', Num_cont: id };
        if (retourEtatId) {
          await api.put(`/etat-vehicules/${retourEtatId}`, retourPayload).catch(() => {});
        } else {
          await api.post('/etat-vehicules', retourPayload).catch(() => {});
        }

        toast.success('Contrat mis à jour.');
      } else {
        const contratRes = await api.post('/contrats', payload);
        const newContratId = contratRes.data.data.id;
        
        // Save Départ état
        await api.post('/etat-vehicules', {
          ...newEtat,
          Type_etat: 'Départ',
          Km: form.Km_auto || 0,
          Num_cont: newContratId
        }).catch(err => {
          toast.error('Contrat créé mais échec de sauvegarde de l\'état de départ.');
          console.error(err);
        });

        // Save Retour état
        await api.post('/etat-vehicules', {
          ...retourEtat,
          Type_etat: 'Retour',
          Num_cont: newContratId
        }).catch(err => {
          toast.error('Contrat créé mais échec de sauvegarde de l\'état de retour.');
          console.error(err);
        });
        toast.success('Contrat créé avec succès.');
      }
      navigate('/contrats');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur.');
    } finally { setSaving(false); }
  };

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button onClick={() => navigate('/contrats')} className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-medium">
        <RiArrowLeftLine /> Retour aux contrats
      </button>

      <div className="card">
        <h2 className="text-lg font-bold text-slate-800 mb-6">
          {isEdit ? `Modifier contrat #${id}` : 'Nouveau contrat'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Parties */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider border-b pb-2 mb-3">Parties Principales</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* AGENT */}
              <div>
                <FormInput label="Agent responsable" name="Id_user" value={form.Id_user} onChange={handleChange} options={users} required />
                {(() => {
                  const u = usersData.find(r => String(r.Id_user) === String(form.Id_user));
                  return u ? (
                    <InfoCard rows={[
                      ['Nom', `${u.Prenom} ${u.Nom}`],
                      ['Rôle', u.Role],
                      ['Email', u.Email],
                    ]} />
                  ) : null;
                })()}
              </div>

              {/* CLIENT */}
              <div>
                <FormInput label="Client" name="Id_client" value={form.Id_client} onChange={handleChange} options={clients} required />
                {(() => {
                  const cl = clientsData.find(r => String(r.Id_client) === String(form.Id_client));
                  return cl ? (
                    <InfoCard rows={[
                      ['Nom', `${cl.Prenom} ${cl.Nom}`],
                      ['Tél', cl.Tel],
                      ['Adresse', cl.Adresse],
                      ['N° Pièce', cl.Num_piece],
                      ['N° Permis', cl.Num_permis],
                    ]} />
                  ) : null;
                })()}
              </div>

              {/* VÉHICULE */}
              <div>
                <FormInput label="Véhicule" name="Id_veh" value={form.Id_veh} onChange={handleChange} options={vehicules} required />
                {(() => {
                  const veh = vehiculesData.find(r => String(r.Id_veh) === String(form.Id_veh));
                  return veh ? (
                    <InfoCard rows={[
                      ['Marque', `${veh.Marque} ${veh.Modele}`],
                      ['Immatr.', veh.Immatr],
                      ['Couleur', veh.Couleur],
                      ['Prix/jour', `${veh.Prix_jours} MAD`],
                      ['KM actuel', veh.Km_actuel != null ? `${Number(veh.Km_actuel).toLocaleString('fr-MA')} km` : 'Non disponible'],
                    ]} />
                  ) : null;
                })()}
              </div>
            </div>
          </div>

          {/* Second Driver Section */}
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-4">
              Second Conducteur (Optionnel)
            </h3>
            
            {/* Choose existing */}
            <div className="mb-4">
              <FormInput 
                label="Sélectionner un conducteur existant :" 
                name="Id_second" 
                value={form.Id_second} 
                onChange={(e) => {
                  handleChange(e);
                  setNewSecondDriver(EMPTY_SECOND); // Clear new driver form if selecting existing
                }}
                options={[{ value: '', label: '— Aucun ou Nouveau —' }, ...seconds]} 
              />
              {(() => {
                // Info card works for both Second_conducteur records and client-sourced ones
                const isClientSource = String(form.Id_second).startsWith('client_');
                let sc;
                if (isClientSource) {
                  const clientId = String(form.Id_second).replace('client_', '');
                  sc = secondsData.find(r => r._fromClient && String(r.Id_client) === clientId);
                } else {
                  sc = secondsData.find(r => !r._fromClient && String(r.Id_second) === String(form.Id_second));
                }
                return sc ? (
                  <InfoCard rows={[
                    ['Nom', `${sc.Prenom} ${sc.Nom}`],
                    ['Tél', sc.Tel],
                    ['N° Permis', sc.Num_permis],
                    ['N° Pièce', sc.Num_piece],
                    ['Adresse', sc.Adresse],
                  ]} />
                ) : null;
              })()}
            </div>

            {/* Create New */}
            <div className="space-y-3">
              <p className="text-xs text-slate-500 font-medium">Ou Ajouter un nouveau conducteur :</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormInput label="Nom" name="Nom" value={newSecondDriver.Nom} onChange={handleSecondDriverChange} />
                <FormInput label="Prénom" name="Prenom" value={newSecondDriver.Prenom} onChange={handleSecondDriverChange} />
                <FormInput label="Téléphone" name="Tel" value={newSecondDriver.Tel} onChange={handleSecondDriverChange} />
                <FormInput label="N° Pièce d'Identité" name="Num_piece" value={newSecondDriver.Num_piece} onChange={handleSecondDriverChange} />
                <FormInput label="N° Permis de Conduire" name="Num_permis" value={newSecondDriver.Num_permis} onChange={handleSecondDriverChange} />
              </div>
            </div>
          </div>

          {/* Dates */}
          <div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Dates et lieux</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1 w-full">
                <label className="text-sm font-medium text-slate-700">Date départ <span className="text-red-500">*</span></label>
                <DatePicker
                  selected={form.Date_dep ? new Date(form.Date_dep) : null}
                  onChange={(date) => handleDateChange('Date_dep', date)}
                  excludeDateIntervals={excludeIntervals}
                  minDate={isEdit ? undefined : new Date()}
                  dateFormat="yyyy-MM-dd"
                  className="input-field w-full"
                  wrapperClassName="w-full"
                  onChangeRaw={(e) => e.preventDefault()}
                  onKeyDown={(e) => e.preventDefault()}
                  required
                />
              </div>
              <FormInput label="Heure départ" name="H_dep" type="time" value={form.H_dep} onChange={handleChange} required />
              <FormInput label="Lieu départ" name="Lieu_dep" value={form.Lieu_dep} onChange={handleChange} required />
              <div className="flex flex-col gap-1 w-full">
                <label className="text-sm font-medium text-slate-700">Date retour <span className="text-red-500">*</span></label>
                <DatePicker
                  selected={form.Date_rtr ? new Date(form.Date_rtr) : null}
                  onChange={(date) => handleDateChange('Date_rtr', date)}
                  excludeDateIntervals={excludeIntervals}
                  minDate={isEdit ? (form.Date_dep ? new Date(form.Date_dep) : undefined) : (form.Date_dep ? new Date(form.Date_dep) : new Date())}
                  dateFormat="yyyy-MM-dd"
                  className="input-field w-full"
                  wrapperClassName="w-full"
                  onChangeRaw={(e) => e.preventDefault()}
                  onKeyDown={(e) => e.preventDefault()}
                  required
                />
              </div>
              <FormInput label="Heure retour" name="H_rtr" type="time" value={form.H_rtr} onChange={handleChange} required />
              <FormInput label="Lieu retour" name="Lieu_rtr" value={form.Lieu_rtr} onChange={handleChange} required />
              <FormInput label="Km départ" name="Km_auto" type="number" value={form.Km_auto} onChange={handleChange} />
              <FormInput label="Statut" name="Statut" value={form.Statut} onChange={handleChange} options={STATUT_OPTIONS} required />
            </div>
          </div>

          {/* Finances */}
          <div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Finances (calculées automatiquement)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-700">Durée (jours)</label>
                <input name="Duree" type="number" value={form.Duree} onChange={handleChange}
                  className="input-field bg-slate-50 font-semibold text-blue-700" readOnly />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-700">Montant HT</label>
                <input name="Montant_ht" type="number" value={form.Montant_ht} onChange={handleChange}
                  className="input-field" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-700">TVA %</label>
                <input name="TVA" type="number" value={form.TVA} onChange={handleChange} className="input-field" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-700">TTC</label>
                <input name="TTC" type="number" value={form.TTC} onChange={handleChange}
                  className="input-field bg-slate-50 font-semibold text-green-700" readOnly />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-700">Avance</label>
                <input name="Avance" type="number" value={form.Avance} onChange={handleChange} className="input-field" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-700">Reste à payer</label>
                <input name="Reste" type="number" value={form.Reste} onChange={handleChange}
                  className="input-field bg-slate-50 font-semibold text-orange-600" readOnly />
              </div>
            </div>
          </div>

          {/* Observations */}
          <div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Observations</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-700">Observations départ</label>
                <textarea name="Obs_dep" value={form.Obs_dep} onChange={handleChange}
                  rows={3} className="input-field resize-none" placeholder="État du véhicule au départ..." />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-700">Observations retour</label>
                <textarea name="Obs_rtr" value={form.Obs_rtr} onChange={handleChange}
                  rows={3} className="input-field resize-none" placeholder="État du véhicule au retour..." />
              </div>
            </div>
          </div>

          {/* Vehicle Initial Condition */}
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-4">
              État du Véhicule (Départ) {depEtatId && <span className="text-xs font-normal text-slate-500 ml-2">— enregistré</span>}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormInput label="Niveau de carburant" name="Niveau_carburant" value={newEtat.Niveau_carburant} onChange={handleEtatChange} required
                  options={['Plein', '3/4', '1/2', '1/4', 'Vide', 'Réserve'].map(v => ({ value: v, label: v }))} />
                <FormInput label="État des pneus" name="Etat_pneus" value={newEtat.Etat_pneus} onChange={handleEtatChange} required
                  options={['Neuf', 'Bon', 'Moyen', 'Usé'].map(v => ({ value: v, label: v }))} />
                <FormInput label="Carrosserie" name="Carrosserie" value={newEtat.Carrosserie} onChange={handleEtatChange} required
                  options={['Bon', 'Rayé', 'Choc léger', 'Choc important'].map(v => ({ value: v, label: v }))} />
                <FormInput label="Vitres" name="Vitres" value={newEtat.Vitres} onChange={handleEtatChange} required
                  options={['Bon', 'Fissuré', 'Brisé'].map(v => ({ value: v, label: v }))} />
                <FormInput label="Intérieur" name="Interieur" value={newEtat.Interieur} onChange={handleEtatChange} required
                  options={['Bon', 'Sale', 'Détérioré'].map(v => ({ value: v, label: v }))} />
                <FormInput label="Décision Circulation" name="Decision_circulation" value={newEtat.Decision_circulation} onChange={handleEtatChange} required
                  options={['Apte', 'Inapte'].map(v => ({ value: v, label: v }))} />
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">Roue de Secours</label>
                  <select name="Roue_secours" value={newEtat.Roue_secours} onChange={handleEtatChange} className="input-field">
                    <option value={1}>Présente</option>
                    <option value={0}>Absente</option>
                  </select>
                </div>
              </div>
              <div className="mt-3">
                <label className="text-sm font-medium text-slate-700 block mb-1">Observation Globale (Rayures, chocs...)</label>
                <textarea name="Observation" value={newEtat.Observation} onChange={handleEtatChange}
                  rows={2} className="input-field resize-none" placeholder="RAS..." />
              </div>
            </div>

          {/* Vehicle Return Condition */}
          <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
            <h3 className="text-sm font-bold text-orange-700 uppercase tracking-wider mb-4">
              État du Véhicule (Retour) {retourEtatId && <span className="text-xs font-normal text-orange-500 ml-2">— enregistré</span>}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">KM Retour</label>
                  <input name="Km" type="number" value={retourEtat.Km} onChange={handleRetourEtatChange} className="input-field" placeholder="Ex: 45200" />
                </div>
                <FormInput label="Niveau de carburant" name="Niveau_carburant" value={retourEtat.Niveau_carburant} onChange={handleRetourEtatChange}
                  options={['Plein', '3/4', '1/2', '1/4', 'Vide', 'Réserve'].map(v => ({ value: v, label: v }))} />
                <FormInput label="État des pneus" name="Etat_pneus" value={retourEtat.Etat_pneus} onChange={handleRetourEtatChange}
                  options={['Neuf', 'Bon', 'Moyen', 'Usé'].map(v => ({ value: v, label: v }))} />
                <FormInput label="Carrosserie" name="Carrosserie" value={retourEtat.Carrosserie} onChange={handleRetourEtatChange}
                  options={['Bon', 'Rayé', 'Choc léger', 'Choc important'].map(v => ({ value: v, label: v }))} />
                <FormInput label="Vitres" name="Vitres" value={retourEtat.Vitres} onChange={handleRetourEtatChange}
                  options={['Bon', 'Fissuré', 'Brisé'].map(v => ({ value: v, label: v }))} />
                <FormInput label="Intérieur" name="Interieur" value={retourEtat.Interieur} onChange={handleRetourEtatChange}
                  options={['Bon', 'Sale', 'Détérioré'].map(v => ({ value: v, label: v }))} />
                <FormInput label="Décision Circulation" name="Decision_circulation" value={retourEtat.Decision_circulation} onChange={handleRetourEtatChange}
                  options={['Apte', 'Inapte'].map(v => ({ value: v, label: v }))} />
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">Roue de Secours</label>
                  <select name="Roue_secours" value={retourEtat.Roue_secours} onChange={handleRetourEtatChange} className="input-field">
                    <option value={1}>Présente</option>
                    <option value={0}>Absente</option>
                  </select>
                </div>
              </div>
              <div className="mt-3">
                <label className="text-sm font-medium text-slate-700 block mb-1">Observation Retour</label>
                <textarea name="Observation" value={retourEtat.Observation} onChange={handleRetourEtatChange}
                  rows={2} className="input-field resize-none" placeholder="État du véhicule au retour..." />
              </div>
            </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => navigate('/contrats')} className="btn-secondary">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary px-8">
              {saving ? 'Enregistrement...' : isEdit ? 'Mettre à jour' : 'Créer le contrat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContratForm;
