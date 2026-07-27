const pool = require('../config/db');

const getPagination = (q) => {
  const page = Math.max(1, parseInt(q.page) || 1);
  const limit = Math.max(1, parseInt(q.limit) || 20);
  return { page, limit, offset: (page - 1) * limit };
};

// GET /api/clients
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const typeFilter = req.query.type; // optional: 'client' | 'second_conducteur'
    const whereClause = typeFilter ? 'WHERE type = ?' : '';
    const params = typeFilter ? [typeFilter] : [];
    const [[{ total }], [rows]] = await Promise.all([
      pool.query(`SELECT COUNT(*) AS total FROM Client ${whereClause}`, params),
      pool.query(`SELECT * FROM Client ${whereClause} ORDER BY Id_client DESC LIMIT ? OFFSET ?`, [...params, limit, offset]),
    ]);
    res.json({ success: true, data: { total, page, limit, rows }, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/clients/:id
const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Client WHERE Id_client = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Client introuvable.', data: null });
    res.json({ success: true, data: rows[0], message: 'OK' });
  } catch (err) { next(err); }
};

// POST /api/clients
const create = async (req, res, next) => {
  try {
    const { Nom, Prenom, Date_naiss, Tel, Adresse, Num_piece, Type_piece, Num_permis, Date_exp_permis, type } = req.body;
    const clientType = (type === 'second_conducteur') ? 'second_conducteur' : 'client';
    if (!Nom || !Prenom || !Date_naiss || !Tel || !Adresse || !Num_piece || !Type_piece || !Num_permis || !Date_exp_permis) {
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants.', data: null });
    }

    const [existing] = await pool.query(
      'SELECT * FROM Client WHERE Num_piece = ? OR Num_permis = ? OR (Nom = ? AND Prenom = ? AND Date_naiss = ?)',
      [Num_piece, Num_permis, Nom, Prenom, Date_naiss]
    );

    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Un client avec ces informations (CIN, Permis ou Nom/Prénom/Date de naissance) existe déjà.', data: null });
    }

    const [result] = await pool.query(
      'INSERT INTO Client (type, Nom, Prenom, Date_naiss, Tel, Adresse, Num_piece, Type_piece, Num_permis, Date_exp_permis) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [clientType, Nom, Prenom, Date_naiss, Tel, Adresse, Num_piece, Type_piece, Num_permis, Date_exp_permis]
    );
    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'Client créé.' });
  } catch (err) { next(err); }
};

// PUT /api/clients/:id
const update = async (req, res, next) => {
  try {
    const { Nom, Prenom, Date_naiss, Tel, Adresse, Num_piece, Type_piece, Num_permis, Date_exp_permis, type } = req.body;
    const clientType = (type === 'second_conducteur') ? 'second_conducteur' : 'client';
    const [result] = await pool.query(
      'UPDATE Client SET type=?, Nom=?, Prenom=?, Date_naiss=?, Tel=?, Adresse=?, Num_piece=?, Type_piece=?, Num_permis=?, Date_exp_permis=? WHERE Id_client=?',
      [clientType, Nom, Prenom, Date_naiss, Tel, Adresse, Num_piece, Type_piece, Num_permis, Date_exp_permis, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Client introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Client mis à jour.' });
  } catch (err) { next(err); }
};

// DELETE /api/clients/:id
const remove = async (req, res, next) => {
  try {
    const id = req.params.id;
    // Delete factures linked to this client's contracts first (ON DELETE RESTRICT)
    await pool.query('DELETE FROM Facture WHERE Num_cont IN (SELECT Num_cont FROM Contrat WHERE Id_client = ?)', [id]);
    // Then delete the contracts
    await pool.query('DELETE FROM Contrat WHERE Id_client = ?', [id]);
    // Finally delete the client
    const [result] = await pool.query('DELETE FROM Client WHERE Id_client = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Client introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Client supprimé.' });
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove };
