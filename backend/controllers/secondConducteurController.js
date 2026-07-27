const pool = require('../config/db');

const getPagination = (q) => {
  const page = Math.max(1, parseInt(q.page) || 1);
  const limit = Math.max(1, parseInt(q.limit) || 20);
  return { page, limit, offset: (page - 1) * limit };
};

// GET /api/second-conducteurs
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const [[{ total }], [rows]] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM Second_conducteur'),
      pool.query('SELECT * FROM Second_conducteur ORDER BY Id_second DESC LIMIT ? OFFSET ?', [limit, offset]),
    ]);
    res.json({ success: true, data: { total, page, limit, rows }, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/second-conducteurs/:id
const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Second_conducteur WHERE Id_second = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Second conducteur introuvable.', data: null });
    res.json({ success: true, data: rows[0], message: 'OK' });
  } catch (err) { next(err); }
};

// POST /api/second-conducteurs
const create = async (req, res, next) => {
  try {
    const { Nom, Prenom, Date_naiss, Num_piece, Type_piece, Num_permis, Date_exp_permis, Tel, Adresse } = req.body;
    if (!Nom || !Prenom || !Date_naiss || !Num_piece || !Type_piece || !Num_permis || !Date_exp_permis || !Tel || !Adresse) {
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants.', data: null });
    }
    const [result] = await pool.query(
      'INSERT INTO Second_conducteur (Nom, Prenom, Date_naiss, Num_piece, Type_piece, Num_permis, Date_exp_permis, Tel, Adresse) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [Nom, Prenom, Date_naiss, Num_piece, Type_piece, Num_permis, Date_exp_permis, Tel, Adresse]
    );
    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'Second conducteur créé.' });
  } catch (err) { next(err); }
};

// PUT /api/second-conducteurs/:id
const update = async (req, res, next) => {
  try {
    const { Nom, Prenom, Date_naiss, Num_piece, Type_piece, Num_permis, Date_exp_permis, Tel, Adresse } = req.body;
    const [result] = await pool.query(
      'UPDATE Second_conducteur SET Nom=?, Prenom=?, Date_naiss=?, Num_piece=?, Type_piece=?, Num_permis=?, Date_exp_permis=?, Tel=?, Adresse=? WHERE Id_second=?',
      [Nom, Prenom, Date_naiss, Num_piece, Type_piece, Num_permis, Date_exp_permis, Tel, Adresse, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Second conducteur introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Second conducteur mis à jour.' });
  } catch (err) { next(err); }
};

// DELETE /api/second-conducteurs/:id
const remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM Second_conducteur WHERE Id_second = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Second conducteur introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Second conducteur supprimé.' });
  } catch (err) { next(err); }
};

// POST /api/second-conducteurs/upsert  (find by Num_piece or create)
const upsert = async (req, res, next) => {
  try {
    const { Nom, Prenom, Date_naiss, Num_piece, Type_piece, Num_permis, Date_exp_permis, Tel, Adresse } = req.body;
    // Try to find existing record by Num_piece
    const [existing] = await pool.query('SELECT Id_second FROM Second_conducteur WHERE Num_piece = ?', [Num_piece]);
    if (existing.length > 0) {
      const id = existing[0].Id_second;
      // Update their info in case it changed
      await pool.query(
        'UPDATE Second_conducteur SET Nom=?, Prenom=?, Date_naiss=?, Type_piece=?, Num_permis=?, Date_exp_permis=?, Tel=?, Adresse=? WHERE Id_second=?',
        [Nom, Prenom, Date_naiss, Type_piece, Num_permis, Date_exp_permis, Tel, Adresse, id]
      );
      return res.json({ success: true, data: { id }, message: 'Second conducteur trouvé.' });
    }
    // Create new
    const [result] = await pool.query(
      'INSERT INTO Second_conducteur (Nom, Prenom, Date_naiss, Num_piece, Type_piece, Num_permis, Date_exp_permis, Tel, Adresse) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [Nom, Prenom, Date_naiss, Num_piece, Type_piece, Num_permis, Date_exp_permis, Tel, Adresse]
    );
    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'Second conducteur créé.' });
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove, upsert };
