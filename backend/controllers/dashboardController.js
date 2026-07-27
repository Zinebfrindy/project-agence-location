const pool = require('../config/db');

// GET /api/dashboard/stats
const getStats = async (req, res, next) => {
  try {
    const queries = [
      pool.query('SELECT COUNT(*) AS total FROM Client'),
      pool.query('SELECT COUNT(*) AS total FROM Vehicule'),
      pool.query("SELECT COUNT(*) AS total FROM Contrat WHERE Statut = 'En_cours'"),
      pool.query("SELECT COUNT(*) AS total FROM Contrat WHERE Statut = 'En_attente'"),
      pool.query("SELECT COUNT(*) AS total FROM Contrat WHERE Statut = 'Terminé'"),
      pool.query('SELECT COUNT(*) AS total FROM Contrat'),
      pool.query('SELECT COALESCE(SUM(TTC), 0) AS total FROM Facture'),
      pool.query('SELECT COALESCE(SUM(Montant), 0) AS total FROM Paiement'),
      pool.query("SELECT COUNT(*) AS total FROM Maintenance WHERE Statut = 'En_cours'"),
      pool.query('SELECT COUNT(*) AS total FROM Dommage'),
      pool.query(`SELECT COUNT(*) AS total FROM Assurance WHERE Date_fin < CURDATE()`),
      pool.query(`
        SELECT co.Num_cont, cl.Nom, cl.Prenom, v.Immatr, v.Marque, co.Date_dep, co.Date_rtr, co.Statut
        FROM Contrat co
        JOIN Client cl ON co.Id_client = cl.Id_client
        JOIN Vehicule v ON co.Id_veh = v.Id_veh
        WHERE co.Statut IN ('En_cours','En_attente')
        ORDER BY co.Date_dep DESC LIMIT 5`),
    ];

    const results = await Promise.all(queries);

    res.json({
      success: true,
      message: 'OK',
      data: {
        clients:              results[0][0][0].total,
        vehicules:            results[1][0][0].total,
        contrats_en_cours:    results[2][0][0].total,
        contrats_en_attente:  results[3][0][0].total,
        contrats_termines:    results[4][0][0].total,
        contrats_total:       results[5][0][0].total,
        chiffre_affaires:     parseFloat(results[6][0][0].total),
        total_encaisse:       parseFloat(results[7][0][0].total),
        maintenances_actives: results[8][0][0].total,
        dommages_total:       results[9][0][0].total,
        assurances_expirees:  results[10][0][0].total,
        contrats_recents:     results[11][0],
      },
    });
  } catch (err) { next(err); }
};

module.exports = { getStats };
