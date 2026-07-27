require('dotenv').config();
const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes            = require('./routes/auth');
const utilisateurRoutes     = require('./routes/utilisateurs');
const clientRoutes          = require('./routes/clients');
const categorieRoutes       = require('./routes/categories');
const vehiculeRoutes        = require('./routes/vehicules');
const secondConducteurRoutes= require('./routes/secondConducteurs');
const contratRoutes         = require('./routes/contrats');
const paiementRoutes        = require('./routes/paiements');
const factureRoutes         = require('./routes/factures');
const etatVehiculeRoutes    = require('./routes/etatVehicules');
const maintenanceRoutes     = require('./routes/maintenances');
const dommageRoutes         = require('./routes/dommages');
const assuranceRoutes       = require('./routes/assurances');
const dashboardRoutes       = require('./routes/dashboard');

const app = express();

// ── Middleware ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ──────────────────────────────────────────────────
app.use('/api/auth',              authRoutes);
app.use('/api/utilisateurs',      utilisateurRoutes);
app.use('/api/clients',           clientRoutes);
app.use('/api/categories',        categorieRoutes);
app.use('/api/vehicules',         vehiculeRoutes);
app.use('/api/second-conducteurs',secondConducteurRoutes);
app.use('/api/contrats',          contratRoutes);
app.use('/api/paiements',         paiementRoutes);
app.use('/api/factures',          factureRoutes);
app.use('/api/etat-vehicules',    etatVehiculeRoutes);
app.use('/api/maintenances',      maintenanceRoutes);
app.use('/api/dommages',          dommageRoutes);
app.use('/api/assurances',        assuranceRoutes);
app.use('/api/dashboard',         dashboardRoutes);

// ── 404 ─────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route introuvable.', data: null });
});

// ── Error Handler ────────────────────────────────────────────
app.use(errorHandler);

// ── Start ────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
  console.log(`   Network:     http://10.32.103.160:${PORT}`);
  console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
