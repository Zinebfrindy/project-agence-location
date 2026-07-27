// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error('🔴 Error:', err.stack || err.message);

  // MySQL duplicate entry
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'Entrée dupliquée : cette valeur existe déjà.',
      data: null,
    });
  }

  // MySQL FK constraint
  if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(409).json({
      success: false,
      message: 'Contrainte de clé étrangère violée.',
      data: null,
    });
  }

  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Erreur interne du serveur.',
    data: null,
  });
};

module.exports = errorHandler;
