const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const notificationController = require('../controllers/notificationController');

// All routes require auth
router.use(protect);

router.get('/', notificationController.getAll);
router.get('/unread-count', notificationController.getUnreadCount);
router.post('/check', notificationController.checkReminders);
router.patch('/read-all', notificationController.markAllAsRead);
router.delete('/clear-all', notificationController.clearAll);
router.patch('/:id/read', notificationController.markAsRead);
router.delete('/:id', notificationController.remove);

module.exports = router;
