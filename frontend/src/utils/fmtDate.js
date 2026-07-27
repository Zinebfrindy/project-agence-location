/**
 * Format an ISO date string → dd/mm/yyyy
 * Returns '—' for null/undefined/empty values
 */
export const fmtDate = (val) => {
  if (!val) return '—';
  try {
    return new Date(val).toLocaleDateString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  } catch {
    return val;
  }
};
