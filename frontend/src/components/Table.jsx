import React from 'react';
import Spinner from './Spinner';
import { RiArrowLeftSLine, RiArrowRightSLine } from 'react-icons/ri';

const Table = ({
  columns,
  data,
  loading,
  page,
  total,
  limit,
  onPageChange,
  actions,
  expandedRowKey,
  expandedRowContent,
}) => {
  const totalPages = Math.ceil(total / limit) || 1;

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="table-wrapper-premium">
        <table className="table-premium">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
              {actions && <th className="no-print" style={{ textAlign: 'right', padding: '14px 16px', color: '#64748b', fontSize: '11px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (actions ? 1 : 0)}
                  style={{ padding: 0 }}
                >
                  <div className="empty-state">
                    <div className="empty-state-icon">📋</div>
                    <p style={{ fontWeight: 600, color: '#94a3b8', marginBottom: 4 }}>Aucun résultat</p>
                    <p style={{ fontSize: '0.8rem', color: '#475569' }}>Aucun enregistrement trouvé.</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, i) => (
                <React.Fragment key={i}>
                  <tr className={`fade-in-up`} style={{ animationDelay: `${i * 50}ms` }}>
                    {columns.map((col) => (
                      <td key={col.key}>
                        {col.render ? col.render(row) : row[col.key] ?? '—'}
                      </td>
                    ))}
                    {actions && (
                      <td className="no-print" style={{ padding: '14px 16px', textAlign: 'right' }}>{actions(row)}</td>
                    )}
                  </tr>
                  {expandedRowKey && expandedRowKey(row) && expandedRowContent && (
                    <tr className="expanded-sub-row">
                      <td colSpan={columns.length + (actions ? 1 : 0)} style={{ padding: 0 }}>
                        {expandedRowContent(row)}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, color: '#64748b', fontSize: '0.875rem' }}>
          <span>Total : <strong style={{ color: '#94a3b8' }}>{total}</strong> entrées</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              className="icon-btn"
              style={{ opacity: page <= 1 ? 0.3 : 1 }}
            >
              <RiArrowLeftSLine style={{ fontSize: '16px' }} />
            </button>
            <span style={{ fontWeight: 600, color: '#94a3b8', padding: '0 8px' }}>
              {page} <span style={{ color: '#475569' }}>/ {totalPages}</span>
            </span>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              className="icon-btn"
              style={{ opacity: page >= totalPages ? 0.3 : 1 }}
            >
              <RiArrowRightSLine style={{ fontSize: '16px' }} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Table;
