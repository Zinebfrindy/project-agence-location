/**
 * Shared branded print card utility.
 * Opens a new window with ABOUELKACIM CAR branded header + footer
 * and prints the provided HTML content.
 *
 * @param {string} title  – Title for the print page (e.g. "Fiche Maintenance")
 * @param {string} bodyHTML – The HTML content to place between header and footer
 * @param {string} [extraStyles] – Optional extra CSS to inject
 */
export const openPrintCard = (title, bodyHTML, extraStyles = '') => {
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
  w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${title}</title>
  <style>
    @page { size: A4; margin: 16mm 20mm; }
    * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; max-width: 780px; margin: 0 auto; color: #000; font-size: 10pt; background: #fff; padding: 10px 0; display: flex; flex-direction: column; min-height: 98vh; }
    .brand-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
    .brand-left { display: flex; flex-direction: column; align-items: center; min-width: 200px; }
    .brand-name { color: ${NAVY}; font-size: 18px; font-weight: 900; letter-spacing: 0.5px; margin-top: -8px; font-family: sans-serif; }
    .brand-right { text-align: center; color: #000; font-size: 11px; font-weight: bold; font-family: serif; }
    .brand-right p { margin: 0 0 6px 0; }
    .brand-right .contact { font-style: italic; font-weight: normal; color: #2b7a9f; }
    .brand-right .contact b { color: #000; font-style: normal; font-weight: bold; }
    hr.navy { border: none; border-top: 2px solid ${NAVY}; margin: 4px 0 12px; }
    .title-bar { border: 2px solid ${NAVY}; padding: 5px 18px; font-weight: bold; font-size: 13px; color: ${NAVY}; text-align: center; display: inline-block; margin-bottom: 4px; }
    .title-wrap { text-align: center; margin-bottom: 10px; }
    .title-sub { font-size: 10px; margin-top: 4px; }
    .section-title { background: ${NAVY}; color: #fff; text-align: center; padding: 3px 6px; font-weight: bold; font-size: 11px; margin: 10px 0 6px; letter-spacing: 0.5px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 20px; padding: 0 4px; }
    .info-row { display: flex; gap: 4px; margin-bottom: 2px; }
    .info-label { font-weight: bold; font-size: 10px; white-space: nowrap; }
    .info-value { font-size: 10px; border-bottom: 1px solid #888; flex: 1; min-width: 60px; }
    .full-col { grid-column: 1 / -1; }
    .print-footer { margin-top: auto; border-top: 2px solid ${NAVY}; padding-top: 6px; text-align: center; font-size: 7.5px; color: #000; line-height: 1.5; padding-bottom: 10px; }
    ${extraStyles}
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

  ${bodyHTML}

  <!-- FOOTER -->
  <div class="print-footer">
    ABOUELKACIM CAR SARL, BLOC P5 APPT 5 IMM 5 1 ETAGE LOT ANNAKHIL ROUTE NATIONAL 09 NOUACEUR, CASABLANCA.<br />
    ICE : 00155002590000059 - RC : 586689 - IF : 40152828 - PATENTE : 32020624 - CNSS : 7671953<br />
    FAX : 0522538717 – TEL : 0661711143 / 0661417907 / 0661948206 / 0661360647<br />
    ABOUELKACIMCAR1123@GMAIL.COM
  </div>
  <script>window.onload=()=>{window.print();setTimeout(()=>window.close(),500);}<\/script>
  </body></html>`);
  w.document.close();
};

/** Format a date to FR locale dd/mm/yyyy */
export const fmtDatePrint = (d) =>
  d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';

/** Format money to FR locale */
export const fmtMoneyPrint = (v) =>
  v !== undefined && v !== null
    ? Number(v).toLocaleString('fr-MA', { minimumFractionDigits: 2 }) + ' MAD'
    : '—';
