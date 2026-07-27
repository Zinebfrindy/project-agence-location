import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import App from './App.jsx';
import './index.css';
import './styles/premium.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              fontSize: '0.875rem',
              background: 'rgba(10,14,26,0.97)',
              color: '#f1f5f9',
              border: '1px solid rgba(255,255,255,0.10)',
              borderRadius: '12px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              backdropFilter: 'blur(20px)',
            },
            success: {
              style: { borderLeft: '3px solid #10B981', border: '1px solid rgba(16,185,129,0.4)' },
              iconTheme: { primary: '#10B981', secondary: '#0a0e1a' },
            },
            error: {
              style: { borderLeft: '3px solid #F43F5E', border: '1px solid rgba(244,63,94,0.4)' },
              iconTheme: { primary: '#F43F5E', secondary: '#0a0e1a' },
            },
          }}
        />
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
