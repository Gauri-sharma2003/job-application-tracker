const asyncWrapper = require('../middleware/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');
const notificationService = require('../services/notificationService');

// GET /api/notifications
const getAll = asyncWrapper(async (req, res) => {
  const result = await notificationService.getAll(req.user._id, req.query);
  ApiResponse.success(res, result);
});

// GET /api/notifications/unread-count
const getUnreadCount = asyncWrapper(async (req, res) => {
  const count = await notificationService.getUnreadCount(req.user._id);
  ApiResponse.success(res, { unreadCount: count });
});

// PATCH /api/notifications/:id/read
const markAsRead = asyncWrapper(async (req, res) => {
  const notification = await notificationService.markAsRead(req.user._id, req.params.id);
  ApiResponse.success(res, { notification });
});

// PATCH /api/notifications/read-all
const markAllAsRead = asyncWrapper(async (req, res) => {
  const result = await notificationService.markAllAsRead(req.user._id);
  ApiResponse.success(res, result);
});

// DELETE /api/notifications/:id
const remove = asyncWrapper(async (req, res) => {
  await notificationService.remove(req.user._id, req.params.id);
  ApiResponse.success(res, { message: 'Notification deleted' });
});

// DELETE /api/notifications/clear-all
const clearAll = asyncWrapper(async (req, res) => {
  const result = await notificationService.clearAll(req.user._id);
  ApiResponse.success(res, result);
});

// POST /api/notifications/check — generate any pending reminders
const checkReminders = asyncWrapper(async (req, res) => {
  const [followUps, interviews] = await Promise.all([
    notificationService.generateFollowUpReminders(req.user._id),
    notificationService.generateInterviewReminders(req.user._id),
  ]);
  ApiResponse.success(res, {
    generated: followUps.length + interviews.length,
    followUps: followUps.length,
    interviews: interviews.length,
  });
});

module.exports = { getAll, getUnreadCount, markAsRead, markAllAsRead, remove, clearAll, checkReminders };
