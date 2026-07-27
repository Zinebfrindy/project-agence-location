const GRADIENTS = {
  blue:   { icon: 'stat-icon-blue',   line: 'linear-gradient(90deg, #3B82F6, #1D4ED8)', heights: [40,65,50,80,60,90,75] },
  green:  { icon: 'stat-icon-green',  line: 'linear-gradient(90deg, #10B981, #047857)', heights: [55,70,45,85,60,75,90] },
  orange: { icon: 'stat-icon-gold',   line: 'linear-gradient(90deg, #F59E0B, #D97706)', heights: [60,40,80,55,70,85,65] },
  purple: { icon: 'stat-icon-purple', line: 'linear-gradient(90deg, #8B5CF6, #6D28D9)', heights: [70,50,85,60,90,45,80] },
  red:    { icon: 'stat-icon-blue',   line: 'linear-gradient(90deg, #F43F5E, #E11D48)', heights: [50,75,60,85,40,70,90] },
};

const StatCard = ({ label, value, icon: Icon, color = 'blue', sub }) => {
  const config = GRADIENTS[color] || GRADIENTS.blue;

  return (
    <div className="stat-card-premium fade-in-up">
      {/* Icon + Live badge row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
          className={config.icon}>
          {Icon && <Icon style={{ fontSize: '22px', color: '#fff' }} />}
        </div>
        <span className="stat-live-badge">Live</span>
      </div>

      {/* Value — uses CSS class so light mode can override */}
      <p className="stat-value">{value ?? '—'}</p>
      <p className="stat-label">{label}</p>
      {sub && <p className="stat-sub">{sub}</p>}

      {/* Sparkline */}
      <div className="sparkline" style={{ marginTop: 16 }}>
        {config.heights.map((h, i) => (
          <span key={i} style={{ height: `${h}%`, background: config.line, animationDelay: `${i * 80}ms` }} />
        ))}
      </div>

      {/* Bottom accent line */}
      <div className="card-bottom-line" style={{ background: config.line }} />
    </div>
  );
};

export default StatCard;
