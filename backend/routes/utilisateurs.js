const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/utilisateurController');
const { protect, authorize } = require('../middleware/auth');

const requireZineb = (req, res, next) => {
  if (req.user && req.user.username === 'zineb') return next();
  return res.status(403).json({ success: false, message: 'Accès refusé. Seul Zineb peut effectuer cette action.' });
};

router.use(protect);

router.get('/',    ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/',   requireZineb, ctrl.create);
router.put('/:id', requireZineb, ctrl.update);
router.delete('/:id', requireZineb, ctrl.remove);

module.exports = router;
