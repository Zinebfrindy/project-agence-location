import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api/axios';
import { PrintHeaderRow } from '../../components/BrandHeader';

/* ── Helpers ───────────────────────────────────────── */
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';

const fmtMoney = (v) =>
  v !== undefined && v !== null
    ? Number(v).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' MAD'
    : '—';

/* ── Component ─────────────────────────────────────── */
const FacturePrint = () => {
  const { id } = useParams();
  const [data, setData]   = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/factures/${id}`)
      .then((r) => {
        setData(r.data.data);
        // Small delay to let the browser render before printing
        setTimeout(() => window.print(), 600);
      })
      .catch(() => setError('Facture introuvable.'));
  }, [id]);

  if (error) return (
    <div style={{ padding: 40, textAlign: 'center', fontFamily: 'sans-serif' }}>
      <p style={{ color: '#c00', fontSize: 18 }}>{error}</p>
    </div>
  );

  if (!data) return (
    <div style={{ padding: 40, textAlign: 'center', fontFamily: 'sans-serif', color: '#666' }}>
      Chargement de la facture…
    </div>
  );

  const tvaAmt  = (Number(data.TTC) - Number(data.Montant_ht)).toFixed(2);
  const tvaPct  = Number(data.TVA) || 20;

  return (
    <>
      {/* ── Screen & Print styles (inline for standalone page) ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: 'Inter', sans-serif;
          background: #f0f0f0;
          color: #111;
        }
        .facture-wrap {
          max-width: 820px;
          margin: 30px auto;
          background: #fff;
          padding: 40px 48px;
          box-shadow: 0 4px 24px rgba(0,0,0,.12);
          border-radius: 8px;
          display: flex;
          flex-direction: column;
          min-height: 95vh;
        }
        /* TOP HEADER */
        .fac-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 28px;
          padding-bottom: 20px;
          border-bottom: 3px solid #1e3a5f;
        }
        .fac-company h2 {
          font-size: 22px;
          font-weight: 700;
          color: #1e3a5f;
          letter-spacing: .5px;
        }
        .fac-company p { font-size: 12px; color: #555; margin-top: 4px; line-height: 1.6; }
        .fac-meta { text-align: right; }
        .fac-meta .fac-num {
          font-size: 18px; font-weight: 700; color: #1e3a5f; margin-bottom: 6px;
        }
        .fac-meta p { font-size: 12px; color: #555; }

        /* PARTIES (Client + Véhicule) */
        .fac-parties {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0;
          border: 1px solid #ccc;
          border-radius: 6px;
          margin-bottom: 20px;
          overflow: hidden;
        }
        .fac-party { padding: 14px 18px; }
        .fac-party:first-child { border-right: 1px solid #ccc; }
        .fac-party h4 {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: .8px;
          color: #1e3a5f;
          margin-bottom: 8px;
          padding-bottom: 6px;
          border-bottom: 1px solid #e0e7ef;
        }
        .fac-party p { font-size: 12px; color: #333; margin-bottom: 4px; line-height: 1.5; }
        .fac-party p span { font-weight: 600; color: #111; }

        /* LOCATION DETAILS */
        .fac-details {
          background: #f7f9fc;
          border: 1px solid #ccc;
          border-radius: 6px;
          padding: 14px 18px;
          margin-bottom: 20px;
        }
        .fac-details h4 {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: .8px;
          color: #1e3a5f;
          margin-bottom: 10px;
          padding-bottom: 6px;
          border-bottom: 1px solid #d0dae8;
        }
        .fac-details-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px 20px;
        }
        .fac-detail-item { font-size: 12px; color: #444; }
        .fac-detail-item span { font-weight: 600; color: #111; display: block; }

        /* AMOUNTS */
        .fac-totals {
          border: 1px solid #ccc;
          border-radius: 6px;
          overflow: hidden;
          margin-bottom: 28px;
        }
        .fac-totals table { width: 100%; border-collapse: collapse; }
        .fac-totals td {
          padding: 9px 18px;
          font-size: 13px;
          border-bottom: 1px solid #eee;
        }
        .fac-totals td:last-child { text-align: right; font-weight: 600; }
        .fac-totals tr.ttc-row td {
          background: #1e3a5f;
          color: #fff;
          font-size: 15px;
          font-weight: 700;
          border-bottom: none;
        }
        .fac-totals tr.dimmed td { color: #666; font-size: 12px; }

        /* SIGNATURES */
        .fac-sigs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-top: 30px;
          padding-top: 16px;
          border-top: 1px solid #ddd;
        }
        .fac-sig { text-align: center; }
        .fac-sig p { font-size: 11px; font-weight: 600; color: #555; margin-bottom: 40px; }
        .fac-sig .sig-line {
          border-top: 1px solid #999;
          padding-top: 6px;
          font-size: 10px;
          color: #aaa;
        }

        .print-footer {
          margin-top: auto;
          border-top: 2px solid #1e3a5f;
          padding-top: 6px;
          text-align: center;
          font-size: 7.5px;
          color: #000;
          line-height: 1.5;
          padding-bottom: 10px;
        }

        /* Print button (screen only) */
        .print-btn {
          display: block;
          margin: 16px auto 0;
          padding: 10px 28px;
          background: #1e3a5f;
          color: #fff;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
        }
        .print-btn:hover { background: #2d5494; }

        @media print {
          body { background: #fff; }
          .facture-wrap {
            box-shadow: none;
            border-radius: 0;
            margin: 0;
            padding: 20px 28px;
          }
          .print-btn { display: none !important; }
          .fac-totals tr.ttc-row td {
            background-color: #1e3a5f !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>

      <div className="facture-wrap">
        <PrintHeaderRow />
        
        {/* Invoice Metadata */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '3px solid #1e3a5f', paddingBottom: 16, marginBottom: 24, marginTop: 16 }}>
          <div style={{ fontSize: 22, fontWeight: 'bold', color: '#1e3a5f' }}>
            FACTURE N° {data.Num_fact}
          </div>
          <div style={{ textAlign: 'right', fontSize: 12, color: '#555' }}>
            <p style={{ margin: '0 0 4px' }}><strong>Date :</strong> {fmtDate(data.Date_emission)}</p>
            <p style={{ margin: 0 }}><strong>Contrat N° :</strong> {data.Num_cont}</p>
          </div>
        </div>

        {/* Client + Véhicule */}
        <div className="fac-parties">
          <div className="fac-party">
            <h4>Client</h4>
            <p>Nom : <span>{data.Client_prenom} {data.Client_nom}</span></p>
            <p>Tél : <span>{data.Client_tel || '—'}</span></p>
            <p>Adresse : <span>{data.Client_adresse || '—'}</span></p>
            <p>Pièce : <span>{data.Type_piece} – {data.Num_piece}</span></p>
          </div>
          <div className="fac-party">
            <h4>Véhicule</h4>
            <p>Marque / Modèle : <span>{data.Marque} {data.Modele}</span></p>
            <p>Immatriculation : <span>{data.Immatr}</span></p>
            <p>Couleur : <span>{data.Couleur}</span></p>
            <p>Catégorie : <span>{data.Categorie_nom}</span></p>
          </div>
        </div>

        {/* Location details */}
        <div className="fac-details">
          <h4>Détails de location</h4>
          <div className="fac-details-grid">
            <div className="fac-detail-item">
              Départ<span>{fmtDate(data.Date_dep)} à {String(data.H_dep || '').slice(0, 5)}</span>
            </div>
            <div className="fac-detail-item">
              Retour<span>{fmtDate(data.Date_rtr)} à {String(data.H_rtr || '').slice(0, 5)}</span>
            </div>
            <div className="fac-detail-item">
              Durée<span>{data.Duree} jour{data.Duree > 1 ? 's' : ''}</span>
            </div>
            <div className="fac-detail-item">
              Lieu départ<span>{data.Lieu_dep || '—'}</span>
            </div>
            <div className="fac-detail-item">
              Lieu retour<span>{data.Lieu_rtr || '—'}</span>
            </div>
            <div className="fac-detail-item">
              Prix / jour<span>{fmtMoney(data.Prix_jours)}</span>
            </div>
          </div>
        </div>

        {/* Amounts */}
        <div className="fac-totals">
          <table>
            <tbody>
              <tr>
                <td>Montant HT</td>
                <td>{fmtMoney(data.Montant_ht)}</td>
              </tr>
              <tr>
                <td>TVA ({tvaPct}%)</td>
                <td>{fmtMoney(tvaAmt)}</td>
              </tr>
              <tr className="ttc-row">
                <td>TOTAL TTC</td>
                <td>{fmtMoney(data.TTC)}</td>
              </tr>
              {data.Avance > 0 && (
                <tr className="dimmed">
                  <td>Avance versée</td>
                  <td>– {fmtMoney(data.Avance)}</td>
                </tr>
              )}
              {data.Reste > 0 && (
                <tr className="dimmed">
                  <td>Reste à payer</td>
                  <td>{fmtMoney(data.Reste)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Signatures */}
        <div className="fac-sigs">
          <div className="fac-sig">
            <p>Signature client</p>
            <div className="sig-line">Lu et approuvé</div>
          </div>
          <div className="fac-sig">
            <p>Cachet et signature société</p>
            <div className="sig-line">ABDELKACIM CAR</div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="print-footer">
          ABOUELKACIM CAR SARL, BLOC P5 APPT 5 IMM 5 1 ETAGE LOT ANNAKHIL ROUTE NATIONAL 09 NOUACEUR, CASABLANCA.<br />
          ICE : 00155002590000059 - RC : 586689 - IF : 40152828 - PATENTE : 32020624 - CNSS : 7671953<br />
          FAX : 0522538717 – TEL : 0661711143 / 0661417907 / 0661948206 / 0661360647<br />
          ABOUELKACIMCAR1123@GMAIL.COM
        </div>

        {/* Screen-only print button */}
        <button className="print-btn" onClick={() => window.print()}>
          🖨️ Imprimer la Facture
        </button>
      </div>
    </>
  );
};

export default FacturePrint;
