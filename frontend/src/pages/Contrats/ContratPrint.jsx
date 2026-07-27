import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api/axios';
import { PrintHeaderRow } from '../../components/BrandHeader';

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR') : '__/__/____';
const fmtNum  = (n) => n !== undefined && n !== null ? Number(n).toLocaleString('fr-MA', { minimumFractionDigits: 2 }) : '0,00';

const InfoRow = ({ label, value }) => (
  <div style={{ display: 'flex', gap: 3, marginBottom: 3 }}>
    <span style={{ fontWeight: 'bold', fontSize: 10, whiteSpace: 'nowrap' }}>{label} :</span>
    <span style={{ fontSize: 10, borderBottom: '1px solid #888', flex: 1, minWidth: 60 }}>{value || ''}</span>
  </div>
);

const SectionTitle = ({ children }) => (
  <div style={{
    background: '#1a3a6e', color: '#fff', textAlign: 'center',
    padding: '3px 6px', fontWeight: 'bold', fontSize: 11, margin: '6px 0 4px',
    letterSpacing: 0.5,
  }}>
    {children}
  </div>
);

const EtatCol = ({ title, bgColor, fields }) => (
  <div>
    <div style={{ background: bgColor, color: '#fff', padding: '4px', fontSize: 9, fontWeight: 'bold', marginBottom: 2 }}>
      {title}
    </div>
    <div style={{ fontSize: 9, padding: '3px 4px', border: '1px solid #ddd', minHeight: 100 }}>
      {fields.map(({ label, value }) => (
        <div key={label} style={{ marginBottom: 2 }}>
          <strong>{label} :</strong> {value ?? '—'}
        </div>
      ))}
    </div>
  </div>
);

const ContratPrint = () => {
  const { id } = useParams();
  const [contrat, setContrat] = useState(null);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    api.get(`/contrats/${id}`)
      .then(r => { setContrat(r.data.data); setTimeout(() => window.print(), 700); })
      .catch(() => setError('Contrat introuvable.'));
  }, [id]);

  if (error)    return <div style={{ padding: 40, textAlign: 'center', color: 'red' }}>{error}</div>;
  if (!contrat) return <div style={{ padding: 40, textAlign: 'center' }}>Chargement…</div>;
  const c = contrat;

  const pageStyle = {
    fontFamily: 'Arial, sans-serif',
    maxWidth: 780,
    margin: '0 auto',
    padding: '16px 20px',
    color: '#000',
    fontSize: 10,
    background: '#fff',
    display: 'flex',
    flexDirection: 'column',
    minHeight: '95vh',
  };

  return (
    <>
      <style>{`
        @media print {
          html, body { margin: 0; padding: 0; height: auto; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .contrat-page  { page-break-after: always; }
        }
      `}</style>

      {/* ══════════════════════ PAGE 1 – CONTRAT ══════════════════════ */}
      <div className="contrat-page" style={pageStyle}>

        {/* HEADER */}
        <PrintHeaderRow />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
          <div></div>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              border: '2px solid #1a3a6e', padding: '5px 18px',
              fontWeight: 'bold', fontSize: 13, color: '#1a3a6e',
            }}>
              CONTRAT DE LOCATION
            </div>
            <div style={{ marginTop: 5, fontSize: 10 }}>
              <strong>N° :</strong> {c.Num_cont} &nbsp; <strong>Le :</strong> {fmtDate(c.Date_dep)}
            </div>
          </div>
        </div>
        <hr style={{ border: '2px solid #1a3a6e', margin: '4px 0 6px' }} />

        {/* CLIENT */}
        <SectionTitle>INFORMATIONS DU LOCATAIRE</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 14px', padding: '0 4px' }}>
          <InfoRow label="Nom et Prénom"     value={`${c.Client_prenom} ${c.Client_nom}`} />
          <InfoRow label="Tél"               value={c.Client_tel} />
          <InfoRow label="Date de naissance" value={fmtDate(c.Client_date_naiss)} />
          <InfoRow label="Nationalité"       value="" />
          <InfoRow label={`N° ${c.Client_type_piece||'CIN'} / PASSPORT`} value={c.Client_num_piece} />
          <InfoRow label="CIN/PASSPORT exp." value="" />
          <InfoRow label="N° de Permis"      value={c.Client_num_permis} />
          <InfoRow label="Permis expire le"  value={fmtDate(c.Client_date_exp_permis)} />
          <div style={{ gridColumn: 'span 2' }}>
            <InfoRow label="Adresse" value={c.Client_adresse} />
          </div>
        </div>

        {/* SECOND DRIVER */}
        <SectionTitle>INFORMATIONS DU SECOND CONDUCTEUR</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 14px', padding: '0 4px' }}>
          <InfoRow label="Nom et Prénom"     value={c.Second_nom ? `${c.Second_prenom} ${c.Second_nom}` : ''} />
          <InfoRow label="Tél"               value={c.Second_tel} />
          <InfoRow label="Date de naissance" value={fmtDate(c.Second_date_naiss)} />
          <InfoRow label="Nationalité"       value="" />
          <InfoRow label={`N° ${c.Second_type_piece||'CIN'} / PASSPORT`} value={c.Second_num_piece} />
          <InfoRow label="CIN/PASSPORT exp." value="" />
          <InfoRow label="N° de Permis"      value={c.Second_num_permis} />
          <InfoRow label="Permis expire le"  value={fmtDate(c.Second_date_exp_permis)} />
        </div>

        {/* VEHICLE */}
        <SectionTitle>INFORMATIONS SUR LE VÉHICULE</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2px 14px', padding: '0 4px' }}>
          <InfoRow label="Marque"           value={`${c.Marque} ${c.Modele}`} />
          <InfoRow label="Immatriculation"  value={c.Immatr} />
          <InfoRow label="Couleur"          value={c.Couleur} />
          <InfoRow label="Lieu de départ"   value={c.Lieu_dep} />
          <InfoRow label="Jour/H. départ"   value={`${fmtDate(c.Date_dep)} ${c.H_dep||''}`} />
          <InfoRow label="KM départ"        value={c.Km_auto} />
          <InfoRow label="Lieu de retour"   value={c.Lieu_rtr} />
          <InfoRow label="Jour/H. retour"   value={`${fmtDate(c.Date_rtr)} ${c.H_rtr||''}`} />
          <InfoRow label="KM retour"        value={c.Rtr_km || ''} />
        </div>

        {/* FINANCIAL TABLE */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 8, fontSize: 10 }}>
          <thead>
            <tr style={{ background: '#1a3a6e', color: '#fff' }}>
              {['Jours','Prix unitaire','Frais supp.','Montant HT','Avance','Reste'].map(h => (
                <th key={h} style={{ border: '1px solid #888', padding: '4px 6px', textAlign: 'center' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ border: '1px solid #888', padding: '6px', textAlign: 'center' }}>{c.Duree}</td>
              <td style={{ border: '1px solid #888', padding: '6px', textAlign: 'center' }}>{fmtNum(c.Prix_jours)} MAD</td>
              <td style={{ border: '1px solid #888', padding: '6px', textAlign: 'center' }}></td>
              <td style={{ border: '1px solid #888', padding: '6px', textAlign: 'center', fontWeight: 'bold' }}>{fmtNum(c.Montant_ht)} MAD</td>
              <td style={{ border: '1px solid #888', padding: '6px', textAlign: 'center' }}>{fmtNum(c.Avance)} MAD</td>
              <td style={{ border: '1px solid #888', padding: '6px', textAlign: 'center' }}>{fmtNum(c.Reste)} MAD</td>
            </tr>
            <tr>
              <td colSpan={6} style={{ border: '1px solid #888', padding: '4px 6px', fontSize: 9, background: '#f5f5f5' }}>
                Total Location HT : <strong>{fmtNum(c.Montant_ht)} MAD</strong>
              </td>
            </tr>
          </tbody>
        </table>

        {/* ÉTAT DÉPART | RETOUR */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 10px', marginTop: 8 }}>
          <EtatCol
            title="État du véhicule — Départ"
            bgColor="#1a3a6e"
            fields={[
              { label: 'Carrosserie',   value: c.Carrosserie },
              { label: 'Vitres',        value: c.Vitres },
              { label: 'Pneus',         value: c.Etat_pneus },
              { label: 'Intérieur',     value: c.Interieur },
              { label: 'Roue sec.',     value: c.Roue_secours === 0 ? 'Absente' : 'Présente' },
              { label: 'Carburant',     value: c.Niveau_carburant },
              { label: 'KM',            value: c.Km_auto || c.Etat_km },
              { label: 'Décision',      value: c.Decision_circulation },
              { label: 'Obs.',          value: c.Observation || 'RAS' },
            ]}
          />
          <EtatCol
            title="État du véhicule — Retour"
            bgColor="#b45309"
            fields={[
              { label: 'Carrosserie',   value: c.Rtr_carrosserie },
              { label: 'Vitres',        value: c.Rtr_vitres },
              { label: 'Pneus',         value: c.Rtr_pneus },
              { label: 'Intérieur',     value: c.Rtr_interieur },
              { label: 'Roue sec.',     value: c.Rtr_roue_secours === 0 ? 'Absente' : c.Rtr_roue_secours === 1 ? 'Présente' : null },
              { label: 'Carburant',     value: c.Rtr_carburant },
              { label: 'KM',            value: c.Rtr_km },
              { label: 'Décision',      value: c.Rtr_decision },
              { label: 'Obs.',          value: c.Rtr_observation },
            ]}
          />
        </div>

        {/* Observations contractuelles */}
        <div style={{ marginTop: 5 }}>
          <div style={{ fontWeight: 'bold', fontSize: 9, borderBottom: '1px solid #1a3a6e', marginBottom: 2 }}>Observations contractuelles Départ</div>
          <div style={{ fontSize: 9, minHeight: 16, borderBottom: '1px dotted #bbb' }}>{c.Obs_dep || ''}</div>
          <div style={{ fontWeight: 'bold', fontSize: 9, borderBottom: '1px solid #1a3a6e', margin: '3px 0 2px' }}>Observations contractuelles Retour</div>
          <div style={{ fontSize: 9, minHeight: 16, borderBottom: '1px dotted #bbb' }}>{c.Obs_rtr || ''}</div>
        </div>

        {/* SIGNATURE */}
        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, textAlign: 'center' }}>
          <div>
            <div style={{ fontSize: 9, fontStyle: 'italic', marginBottom: 22 }}>
              J'ai lu et j'accepte les formes mentionnées au recto et verso du présent contrat.
            </div>
            <hr style={{ borderTop: '1px solid #444', margin: '0 20px' }} />
            <strong style={{ fontSize: 9 }}>Signature du locataire</strong>
          </div>
          <div>
            <div style={{ fontSize: 9, marginBottom: 22 }}>Date : {fmtDate(c.Date_dep)}</div>
            <hr style={{ borderTop: '1px solid #444', margin: '0 20px' }} />
            <strong style={{ fontSize: 9 }}>Signature du second conducteur</strong>
          </div>
          <div>
            <div style={{ fontSize: 9, marginBottom: 22 }}>&nbsp;</div>
            <hr style={{ borderTop: '1px solid #444', margin: '0 20px' }} />
            <strong style={{ fontSize: 9 }}>Signature ABOUELKACIM CAR</strong>
          </div>
        </div>

        {/* FOOTER */}
        <div style={{ marginTop: 'auto', borderTop: '2px solid #000', paddingTop: 5, textAlign: 'center', fontSize: 7.5, color: '#000', lineHeight: 1.5, paddingBottom: 10 }}>
          ABOUELKACIM CAR SARL, BLOC P5 APPT 5 IMM 5 1 ETAGE LOT ANNAKHIL ROUTE NATIONAL 09 NOUACEUR, CASABLANCA.<br />
          ICE : 00155002590000059 - RC : 586689 - IF : 40152828 - PATENTE : 32020624 - CNSS : 7671953<br />
          FAX : 0522538717 – TEL : 0661711143 / 0661417907 / 0661948206 / 0661360647<br />
          ABOUELKACIMCAR1123@GMAIL.COM
        </div>
      </div>

      {/* ══════════════════════ PAGE 2 – CONDITIONS GÉNÉRALES ══════════════════════ */}
      <div className="conditions-page" style={{ ...pageStyle, padding: '12px 18px' }}>
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <h2 style={{
            fontSize: 14, fontWeight: 'bold', color: '#000',
            borderBottom: '2px solid #000', display: 'inline-block', paddingBottom: 4,
            textDecoration: 'underline', textUnderlineOffset: 4,
            letterSpacing: 1.5, textTransform: 'uppercase',
          }}>
            CONDITIONS GENERALES DE LOCATION
          </h2>
        </div>
        <div style={{ fontSize: 8.5, lineHeight: 1.55, columns: 2, columnGap: 20, textAlign: 'justify', color: '#000' }}>
          <p style={{ margin: '0 0 4px' }}><strong>CONDITIONS DE LOCATION :</strong> Tous locataires et conducteurs autorisé, désignés par ABOUELKACIM CAR au recto du présent contrat sont tenus de fourner une carte d'identité ou un passeport en cours de validité et un permis de conduire (1 an de validité minimum).</p>
          <p style={{ margin: '0 0 4px' }}>La lactation est consentie pour une durée ferme précisée au recto du présent contrat.</p>
          <p style={{ margin: '0 0 4px' }}>La journée de location correspond à 24 heures, à partir de l'heure de la prise en charge du véhicule. Toute journée commencée est due.</p>
          <p style={{ margin: '0 0 4px' }}>ABOUELKACIM CAR se réserve le plein droit de mettre fin à la location sans justification ou indemnité au cas où le locataire n'aurait pas respecté une des obligations du présent contrat lui revenant.</p>
          <p style={{ margin: '0 0 4px' }}>Dès remise du véhicule, le locataire et les conducteurs agréés deviennent entièrement responsables envers ABOUELKACIM CAR de l'exécution intégrale des présentes conditions.</p>
          <p style={{ margin: '0 0 4px' }}><strong>MECANIQUE :</strong> L'usure mécanique normale est à la charge d'ABOUELKACIM CAR. Toutes les réparations provenant d'une usure anormale, d'une négligence de la part du client ou d'une cause accidentelle seront à la charge du client.</p>
          <p style={{ margin: '0 0 4px' }}>Les pièces de rechange remplacées devront être présentées avec la facture régulièrement acquittée mentionnant le montant intégral de la réparation.</p>
          <p style={{ margin: '0 0 4px' }}><strong>PNEUMATIQUES :</strong> Le locataire déclare que les Cinq pneus de la voiture sont en bon état, sans coupure que l'usure est normale. En cas de détérioration de l'un d'entre eux pour une cause autre que l'usure normale, le locataire s'engage à remplacer immédiatement par un pneu de même dimension et de la même marque que ceux qui équipaient le véhicule loué, l'assurance complémentaire ne couvre en aucun cas détérioration des pneus.</p>
          <p style={{ margin: '0 0 4px' }}><strong>ETAT DE VEHICULE :</strong> Le locataire ne pourra en aucun cas réclamer à ABOUELKACIM CAR des dommages et intérêt, soit pour retard de remise de la voiture ou annulation de la location, soit pour le cas de réparation nécessaire dû à l'usure normale et effectuée au cours de la location.</p>
          <p style={{ margin: '0 0 4px' }}><strong>ABOUELKACIM CAR</strong> dégage toute responsabilité en cas d'accident de personne ou de chose avant pu résulter de défaut de construction ou de réparations antérieures. Le locataire a la responsabilité de prendre soin du véhicule, de ne pas l'utiliser dans le cadre des compétitions sportives automobiles ou pour des transports rémunère ou clandestins.</p>
          <p style={{ margin: '0 0 4px' }}><strong>ABOUELKACIM CAR</strong> dégage toute responsabilité pour les utilisations illégales de la voiture par les locataires.</p>
          <p style={{ margin: '0 0 4px' }}><strong>GARANTIES OPTINNELLES ET ASSURANCES COMLEMENTAIRES :</strong> Le locataire est garanti suivant les conditions générales des polices d'assurances contractées par ABOUELKACIM CAR, à savoir :</p>
          <p style={{ margin: '0 0 4px' }}>Les accidents causés aux tiers selon la franchise et la responsabilité civile.</p>
          <p style={{ margin: '0 0 4px' }}>Pour l'incendie et vois des accessoires, vêtement et tous les objets à l'intérieur de la voiture et du coffre, le locataire reste son propre assureur.</p>
          <p style={{ margin: '0 0 4px' }}>Le client devra rendre clé constat de police dûment rempli et à défaut prendre en charge toutes les sommes pour réparation du véhicule.</p>
          <p style={{ margin: '0 0 4px' }}>Le client ne devra en aucun cas discuter de la responsabilité de l'accident ni transigez avec les tiers ou faire acte pouvant géner ou engager la compagnie d'assurance dans le dérèglement du sinistre.</p>
          <p style={{ margin: '0 0 4px' }}>Le locataire demeure responsable des dégâts occasionnés aux parties intérieurs du véhicule pour quelle que cause que ce soit même s'il a souscrit ou rachat de la franchise CDW</p>
          <p style={{ margin: '0 0 2px' }}>-les parties intérieures s'entendant des organes situés sous le châssis.</p>
          <p style={{ margin: '0 0 2px' }}>-les dégradations à l'intérieur du véhicule.</p>
          <p style={{ margin: '0 0 4px' }}>Les dommages causés aux pneumatiques, jantes, radiateur, cardan, etc.... qui ne sont pas couverts par l'assureur.</p>
          <p style={{ margin: '0 0 4px' }}>Enfin, le locataire est déchu des garanties vol, incendie est dommages causés au véhicule, tout conducteur en état d'ivresse ou sous l'emprise d'un état alcoolique ou sous l'effet de drogues ou de toutes autre substance modifiant les réflexes indispensables à la conduite.</p>
          <p style={{ margin: '0 0 4px' }}><strong>CAUTION&PROLONGATION :</strong> Le locataire paiera d'avance, la caution déposée par lui ne pourra en aucun cas servir à une prolongation. Le locataire doit demander au loueur, au moins 48 heures à l'avance, la prolongation de la location en l'accompagnant de la provision correspondante, sous peine de l'exposer à des poursuites judiciaires pour détournement du véhicule et abus de confiance. Cependant le loueur se réserve le droit de refuser la prolongation de la location, avec obligation pour ce dernier de restituer immédiatement le véhicule.</p>
          <p style={{ margin: '0 0 4px' }}><strong>ASSURANCE VOL :</strong> Le locataire est assuré contre le vol, mais cette garantie ne peut jouer que sous réserve de la restitution des clés, la carte grise du véhicule et des autres documents nécessaires à la circulation. La franchise reste à charge du client.</p>
          <p style={{ margin: '0 0 4px' }}><strong>RESTITUTION DU VEHICULE :</strong> Le véhicule doit être restitué pendant les heures d'ouverture des agences de location, à la date, l'heure et l'endroit prévu au contrat. Le véhicule doit également être restitué avec les documents, équipement, et accessoires à la circulation. Si le locataire ne peut restituer les documents de circulation ou les clés du véhicule, il doit acquitter jusqu'à production par lui d'une attestation de perte ainsi que les frais de délivrance du duplicata.</p>
          <p style={{ margin: '0 0 4px' }}><strong>AMENDES ET CONTRAVENTIONS :</strong> Le locataire et ou les conducteurs agréés sont responsables des amendes contraventions et procès-verbaux à leur encontre, il s'engage à rembourser le montant à ABOUELKACEM CAR si celui-ci était amené à en faire l'avance.</p>
          <p style={{ margin: '0 0 4px' }}><strong>JURIDICTION :</strong> En cas de litige qui pourrait naitre de l'exécution du présent contrat, les tribunaux de Casablanca seront seuls compétents.</p>
        </div>

        {/* FOOTER */}
        <div style={{ marginTop: 'auto', borderTop: '2px solid #000', paddingTop: 5, textAlign: 'center', fontSize: 7.5, color: '#000', lineHeight: 1.5, paddingBottom: 10 }}>
          ABOUELKACIM CAR SARL, BLOC P5 APPT 5 IMM 5 1 ETAGE LOT ANNAKHIL ROUTE NATIONAL 09 NOUACEUR, CASABLANCA.<br />
          ICE : 00155002590000059 - RC : 586689 - IF : 40152828 - PATENTE : 32020624 - CNSS : 7671953<br />
          FAX : 0522538717 – TEL : 0661711143 / 0661417907 / 0661948206 / 0661360647<br />
          ABOUELKACIMCAR1123@GMAIL.COM
        </div>
      </div>
    </>
  );
};

export default ContratPrint;
