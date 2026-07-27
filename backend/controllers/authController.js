const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username et mot de passe obligatoires.', data: null });
    }

    const [rows] = await pool.query(
      'SELECT * FROM Utilisateur WHERE Username = ? AND Statut = "Actif"',
      [username]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Identifiants invalides.', data: null });
    }

    const user = rows[0];

    // Compare hashed password (fallback: plain comparison for seed data)
    let isMatch = false;
    if (user.Password) {
      isMatch = await bcrypt.compare(password, user.Password);
    } else {
      // Seed users have no password column — use a default for dev
      isMatch = password === 'admin123';
    }

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Identifiants invalides.', data: null });
    }

    const token = jwt.sign(
      { id: user.Id_user, username: user.Username, role: user.Role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Connexion réussie.',
      data: {
        token,
        user: {
          id: user.Id_user,
          nom: user.Nom,
          prenom: user.Prenom,
          username: user.Username,
          role: user.Role,
          email: user.Email,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/logout
 * Stateless JWT — client discards token; server acknowledges.
 */
const logout = (_req, res) => {
  res.status(200).json({ success: true, message: 'Déconnexion réussie.', data: null });
};

module.exports = { login, logout };
