const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/categorieController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/',    ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/',   authorize('Admin', 'Responsable'), ctrl.create);
router.put('/:id', authorize('Admin', 'Responsable'), ctrl.update);
router.delete('/:id', authorize('Admin'), ctrl.remove);

module.exports = router;
