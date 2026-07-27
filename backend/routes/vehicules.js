const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/vehiculeController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// Special routes BEFORE /:id to avoid param conflict
router.get('/disponible', ctrl.getDisponibles);

router.get('/',    ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/',   authorize('Admin', 'Responsable'), ctrl.create);
router.put('/:id', authorize('Admin', 'Responsable'), ctrl.update);
router.delete('/:id', authorize('Admin'), ctrl.remove);

module.exports = router;
