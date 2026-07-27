import { RiPrinterLine } from 'react-icons/ri';

/**
 * PrintButton — a simple button that triggers window.print().
 * Each page supplies its own branded print-header inside its print-wrapper.
 */
const PrintButton = () => (
  <button
    onClick={() => window.print()}
    className="no-print flex items-center gap-2 bg-slate-700 hover:bg-slate-800 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 text-sm"
  >
    <RiPrinterLine className="text-lg" />
    Imprimer
  </button>
);

export default PrintButton;
