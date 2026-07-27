const pool = require('../config/db');

const getPagination = (q) => {
  const page = Math.max(1, parseInt(q.page) || 1);
  const limit = Math.max(1, parseInt(q.limit) || 20);
  return { page, limit, offset: (page - 1) * limit };
};

// GET /api/factures
const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const [[{ total }], [rows]] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM Facture'),
      pool.query(`
        SELECT f.Num_fact, f.Date_emission, f.Montant_ht, f.TVA, f.TTC, f.Num_cont,
               cl.Nom AS Client_nom, cl.Prenom AS Client_prenom,
               v.Marque, v.Modele, v.Immatr
        FROM Facture f
        JOIN Contrat co ON f.Num_cont = co.Num_cont
        JOIN Client cl   ON co.Id_client = cl.Id_client
        JOIN Vehicule v  ON co.Id_veh = v.Id_veh
        ORDER BY f.Num_fact DESC LIMIT ? OFFSET ?`, [limit, offset]),
    ]);
    res.json({ success: true, data: { total, page, limit, rows }, message: 'OK' });
  } catch (err) { next(err); }
};

// GET /api/factures/:id  — full JOIN for print page
const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        f.Num_fact, f.Date_emission, f.Montant_ht, f.TVA, f.TTC, f.Num_cont,
        co.Date_dep, co.H_dep, co.Date_rtr, co.H_rtr,
        co.Lieu_dep, co.Lieu_rtr, co.Duree, co.Avance, co.Reste,
        cl.Nom  AS Client_nom,  cl.Prenom  AS Client_prenom,
        cl.Tel  AS Client_tel,  cl.Adresse AS Client_adresse,
        cl.Num_piece, cl.Type_piece,
        v.Marque, v.Modele, v.Immatr, v.Couleur,
        cat.Nom      AS Categorie_nom,
        cat.Prix_jours
      FROM Facture f
      JOIN Contrat        co  ON f.Num_cont    = co.Num_cont
      JOIN Client         cl  ON co.Id_client  = cl.Id_client
      JOIN Vehicule       v   ON co.Id_veh     = v.Id_veh
      JOIN Categorie_vehicule cat ON v.Ref_cat = cat.Ref_cat
      WHERE f.Num_fact = ?`, [req.params.id]);
    if (!rows.length)
      return res.status(404).json({ success: false, message: 'Facture introuvable.', data: null });
    res.json({ success: true, data: rows[0], message: 'OK' });
  } catch (err) { next(err); }
};

// POST /api/factures
const create = async (req, res, next) => {
  try {
    const { Date_emission, Montant_ht, TVA, TTC, Num_cont } = req.body;
    if (!Montant_ht || !TTC || !Num_cont) {
      return res.status(400).json({ success: false, message: 'Champs obligatoires manquants.', data: null });
    }
    const today = Date_emission || new Date().toISOString().slice(0, 10);
    const [result] = await pool.query(
      'INSERT INTO Facture (Date_emission, Montant_ht, TVA, TTC, Num_cont) VALUES (?, ?, ?, ?, ?)',
      [today, Montant_ht, TVA ?? 20, TTC, Num_cont]
    );
    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'Facture créée.' });
  } catch (err) { next(err); }
};

// PUT /api/factures/:id
const update = async (req, res, next) => {
  try {
    const { Date_emission, Montant_ht, TVA, TTC, Num_cont } = req.body;
    const [result] = await pool.query(
      'UPDATE Facture SET Date_emission=?, Montant_ht=?, TVA=?, TTC=?, Num_cont=? WHERE Num_fact=?',
      [Date_emission, Montant_ht, TVA, TTC, Num_cont, req.params.id]
    );
    if (!result.affectedRows)
      return res.status(404).json({ success: false, message: 'Facture introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Facture mise à jour.' });
  } catch (err) { next(err); }
};

// DELETE /api/factures/:id
const remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM Facture WHERE Num_fact = ?', [req.params.id]);
    if (!result.affectedRows)
      return res.status(404).json({ success: false, message: 'Facture introuvable.', data: null });
    res.json({ success: true, data: null, message: 'Facture supprimée.' });
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove };
