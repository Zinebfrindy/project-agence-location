const pool = require('../config/db');

const getPagination = (query) => {
  const page  = Math.max(1, parseInt(query.page)  || 1);
  const limit = Math.max(1, parseInt(query.limit) || 20);
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

// GET /api/utilisateurs
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const [[{ total }], [rows]] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM Utilisateur'),
      pool.query('SELECT Id_user, Nom, Prenom, Role, Statut, Email, Username, Date_create FROM Utilisateur ORDER BY Id_user DESC LIMIT ? OFFSET ?', [limit, offset]),
    ]);
    res.json({ success: true, data: { total, page, limit, rows }, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/utilisateurs/:id
const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT Id_user, Nom, Prenom, Role, Statut, Email, Username, Date_create FROM Utilisateur WHERE Id_user = ?',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Utilisateur introuvable.', data: null });
    res.json({ success: true, data: rows[0], message: 'OK' });
  } catch (err) { next(err); }
};

// POST /api/utilisateurs
const create = async (req, res, next) => {
  try {
    const { Nom, Prenom, Role, Statut, Email, Username, Password } = req.body;
    if (!Nom || !Prenom || !Role || !Email || !Username || !Password) {
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants.', data: null });
    }
    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash(Password, 10);
    const [result] = await pool.query(
      'INSERT INTO Utilisateur (Nom, Prenom, Role, Statut, Email, Username, Password) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [Nom, Prenom, Role, Statut || 'Actif', Email, Username, hashed]
    );
    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'Utilisateur créé.' });
  } catch (err) { next(err); }
};

// PUT /api/utilisateurs/:id
const update = async (req, res, next) => {
  try {
    const { Nom, Prenom, Role, Statut, Email, Username } = req.body;
    const [result] = await pool.query(
      'UPDATE Utilisateur SET Nom=?, Prenom=?, Role=?, Statut=?, Email=?, Username=? WHERE Id_user=?',
      [Nom, Prenom, Role, Statut, Email, Username, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Utilisateur introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Utilisateur mis à jour.' });
  } catch (err) { next(err); }
};

// DELETE /api/utilisateurs/:id
const remove = async (req, res, next) => {
  try {
    // Prevent deletion of users who have contracts to maintain history
    const [contracts] = await pool.query('SELECT COUNT(*) as count FROM Contrat WHERE Id_user = ?', [req.params.id]);
    
    if (contracts[0].count > 0) {
      // Soft delete: Mark as Inactif instead of deleting
      await pool.query('UPDATE Utilisateur SET Statut = "Inactif" WHERE Id_user = ?', [req.params.id]);
      return res.json({ 
        success: true, 
        data: null, 
        message: "Cet administrateur est lié à des contrats existants. Il a été désactivé (Inactif) pour conserver l'historique." 
      });
    }

    const [result] = await pool.query('DELETE FROM Utilisateur WHERE Id_user = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Utilisateur introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Utilisateur supprimé.' });
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove };
