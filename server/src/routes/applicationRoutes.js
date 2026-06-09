const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const applicationController = require('../controllers/applicationController');

// All routes require auth
router.use(protect);

router.route('/')
  .post(applicationController.create)
  .get(applicationController.getAll);

router.get('/kanban', applicationController.getKanban);
router.get('/stats', applicationController.getStats);

router.route('/:id')
  .get(applicationController.getById)
  .put(applicationController.update)
  .delete(applicationController.remove);

router.patch('/:id/status', applicationController.updateStatus);

module.exports = router;
