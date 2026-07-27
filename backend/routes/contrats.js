const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/contratController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// Special routes BEFORE /:id
router.get('/client/:id',   ctrl.getByClient);
router.get('/vehicule/:id', ctrl.getByVehicule);

router.get('/',    ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/',   ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', authorize('Admin', 'Responsable'), ctrl.remove);

module.exports = router;
