import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { RiCarLine, RiEyeLine, RiEyeOffLine, RiLockLine, RiUserLine } from 'react-icons/ri';

const Login = () => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.username, form.password);
      toast.success('Connexion réussie !');
      navigate('/');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Identifiants invalides.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#080C14',
      backgroundImage: 'radial-gradient(ellipse at 20% 50%, rgba(79,158,255,0.12) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(129,140,248,0.09) 0%, transparent 50%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1.5rem', position: 'relative', overflow: 'hidden',
    }}>
      {/* Background orbs */}
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(79,158,255,0.12) 0%, transparent 70%)', filter: 'blur(80px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '60vw', height: '60vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(129,140,248,0.1) 0%, transparent 70%)', filter: 'blur(80px)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: 72, height: 72, borderRadius: 20, margin: '0 auto 1.25rem',
            background: 'linear-gradient(135deg, #4F9EFF, #818CF8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 30px rgba(79,158,255,0.4)',
          }}>
            <RiCarLine style={{ fontSize: '2rem', color: '#fff' }} />
          </div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.875rem', fontWeight: 900, color: '#f1f5f9', letterSpacing: '-0.03em', marginBottom: 6 }}>
            ABOUELKACIM CAR
          </h1>
          <p style={{ color: '#4F9EFF', fontSize: '0.875rem', fontWeight: 500 }}>
            Système de gestion de location
          </p>
        </div>

        {/* Glass Card */}
        <div style={{
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.10)',
          borderRadius: 24, backdropFilter: 'blur(20px)',
          boxShadow: '0 50px 100px rgba(0,0,0,0.5), 0 0 0 1px rgba(79,158,255,0.05)',
          padding: '2.5rem', animation: 'modal-enter 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards',
        }}>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.75rem', background: 'linear-gradient(135deg, #f1f5f9, #818CF8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Connexion
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Username */}
            <div>
              <label style={{ display: 'block', color: '#94A3B8', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 8 }}>
                Nom d'utilisateur
              </label>
              <div style={{ position: 'relative' }}>
                <RiUserLine style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#475569', fontSize: '16px' }} />
                <input
                  type="text" name="username" value={form.username} onChange={handleChange}
                  required autoFocus placeholder="kbenali"
                  style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 12, padding: '12px 16px 12px 42px', color: '#f1f5f9', fontSize: '0.875rem', outline: 'none', transition: 'all 0.2s ease' }}
                  onFocus={e => { e.target.style.borderColor = '#4F9EFF'; e.target.style.boxShadow = '0 0 0 3px rgba(79,158,255,0.15)'; e.target.style.background = 'rgba(79,158,255,0.05)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.10)'; e.target.style.boxShadow = 'none'; e.target.style.background = 'rgba(255,255,255,0.04)'; }}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{ display: 'block', color: '#94A3B8', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 8 }}>
                Mot de passe
              </label>
              <div style={{ position: 'relative' }}>
                <RiLockLine style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#475569', fontSize: '16px' }} />
                <input
                  type={showPwd ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange}
                  required placeholder="••••••••"
                  style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 12, padding: '12px 44px 12px 42px', color: '#f1f5f9', fontSize: '0.875rem', outline: 'none', transition: 'all 0.2s ease' }}
                  onFocus={e => { e.target.style.borderColor = '#4F9EFF'; e.target.style.boxShadow = '0 0 0 3px rgba(79,158,255,0.15)'; e.target.style.background = 'rgba(79,158,255,0.05)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.10)'; e.target.style.boxShadow = 'none'; e.target.style.background = 'rgba(255,255,255,0.04)'; }}
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: '#475569', background: 'none', border: 'none', cursor: 'pointer', padding: 0, lineHeight: 1 }}>
                  {showPwd ? <RiEyeOffLine style={{ fontSize: '16px' }} /> : <RiEyeLine style={{ fontSize: '16px' }} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading}
              style={{
                marginTop: 8, background: loading ? 'rgba(79,158,255,0.4)' : 'linear-gradient(135deg, #4F9EFF, #3B82F6)',
                border: 'none', borderRadius: 12, padding: '14px', color: '#fff', fontSize: '1rem', fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer', boxShadow: loading ? 'none' : '0 4px 20px rgba(79,158,255,0.4)',
                transition: 'all 0.2s ease', fontFamily: 'Syne, sans-serif', letterSpacing: '-0.01em',
              }}
              onMouseEnter={e => { if (!loading) { e.currentTarget.style.boxShadow = '0 8px 30px rgba(79,158,255,0.6)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 4px 20px rgba(79,158,255,0.4)'; e.currentTarget.style.transform = 'none'; }}
            >
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.5rem', padding: '12px', background: 'rgba(79,158,255,0.06)', border: '1px solid rgba(79,158,255,0.15)', borderRadius: 10 }}>
            <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Compte démo : <span style={{ fontFamily: 'monospace', color: '#4F9EFF', fontWeight: 700 }}>kbenali</span> / <span style={{ fontFamily: 'monospace', color: '#4F9EFF', fontWeight: 700 }}>admin123</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
