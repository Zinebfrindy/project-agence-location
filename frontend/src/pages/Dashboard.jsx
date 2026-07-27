import { useEffect, useState } from 'react';
import api from '../api/axios';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';
import {
  RiUserLine, RiCarLine, RiFileList3Line,
  RiMoneyDollarCircleLine, RiToolsLine, RiAlertLine,
} from 'react-icons/ri';

const STATUS_BADGE = {
  En_cours:   'badge-success',
  En_attente: 'badge-warning',
  Terminé:    'badge-info',
  Annulé:     'badge-danger',
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then((r) => setStats(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard label="Total clients"       value={stats?.clients}             icon={RiUserLine}              color="blue" />
        <StatCard label="Véhicules"           value={stats?.vehicules}           icon={RiCarLine}               color="purple" />
        <StatCard label="Contrats en cours"   value={stats?.contrats_en_cours}   icon={RiFileList3Line}         color="green" />
        <StatCard label="En attente"          value={stats?.contrats_en_attente} icon={RiFileList3Line}         color="orange" />
        <StatCard
          label="Chiffre d'affaires (TTC)"
          value={`${Number(stats?.chiffre_affaires || 0).toLocaleString('fr-MA')} MAD`}
          icon={RiMoneyDollarCircleLine}
          color="green"
        />
        <StatCard
          label="Total encaissé"
          value={`${Number(stats?.total_encaisse || 0).toLocaleString('fr-MA')} MAD`}
          icon={RiMoneyDollarCircleLine}
          color="blue"
        />
        <StatCard label="Maintenances actives"  value={stats?.maintenances_actives} icon={RiToolsLine}  color="orange" />
        <StatCard label="Dommages enregistrés"  value={stats?.dommages_total}       icon={RiAlertLine}  color="red" />
        <StatCard
          label="Assurances expirées"
          value={stats?.assurances_expirees}
          icon={RiAlertLine}
          color="red"
          sub="À renouveler"
        />
      </div>

      {/* Recent Contracts */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', fontWeight: 800, color: '#f1f5f9', marginBottom: '1rem', letterSpacing: '-0.01em' }}>
          Contrats récents
        </h2>
        {stats?.contrats_recents?.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📄</div>
            <p style={{ fontWeight: 600, color: '#94a3b8' }}>Aucun contrat actif</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  {['N° Contrat', 'Client', 'Véhicule', 'Départ', 'Retour', 'Statut'].map(h => (
                    <th key={h} style={{ padding: '10px 12px 10px 0', color: '#64748b', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', textAlign: 'left' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.contrats_recents.map((c) => (
                  <tr key={c.Num_cont}
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(79,158,255,0.04)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px 12px 12px 0', fontWeight: 700, color: '#4F9EFF' }}>#{c.Num_cont}</td>
                    <td style={{ padding: '12px 12px 12px 0', color: '#cbd5e1' }}>{c.Prenom} {c.Nom}</td>
                    <td style={{ padding: '12px 12px 12px 0', color: '#94a3b8' }}>{c.Marque} – {c.Immatr}</td>
                    <td style={{ padding: '12px 12px 12px 0', color: '#94a3b8', fontFamily: 'monospace', fontSize: '0.8rem' }}>{c.Date_dep}</td>
                    <td style={{ padding: '12px 12px 12px 0', color: '#94a3b8', fontFamily: 'monospace', fontSize: '0.8rem' }}>{c.Date_rtr}</td>
                    <td style={{ padding: '12px 0' }}>
                      <span className={STATUS_BADGE[c.Statut] || 'badge-info'}>
                        {c.Statut?.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
