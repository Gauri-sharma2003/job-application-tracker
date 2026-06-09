const Notification = require('../models/Notification');
const Application = require('../models/Application');

/**
 * Notification Service
 * Handles CRUD + automatic notification generation from app events
 */

// ─── CRUD ────────────────────────────────────────────────────────

const getAll = async (userId, { page = 1, limit = 20, unreadOnly = false }) => {
  const filter = { userId };
  if (unreadOnly === 'true' || unreadOnly === true) filter.read = false;

  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId, read: false }),
  ]);

  return { notifications, total, unreadCount, page: Number(page), limit: Number(limit) };
};

const getUnreadCount = async (userId) => {
  return Notification.countDocuments({ userId, read: false });
};

const markAsRead = async (userId, notificationId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { read: true },
    { new: true }
  );
  if (!notification) {
    const error = new Error('Notification not found');
    error.statusCode = 404;
    throw error;
  }
  return notification;
};

const markAllAsRead = async (userId) => {
  await Notification.updateMany({ userId, read: false }, { read: true });
  return { message: 'All notifications marked as read' };
};

const remove = async (userId, notificationId) => {
  const notification = await Notification.findOneAndDelete({ _id: notificationId, userId });
  if (!notification) {
    const error = new Error('Notification not found');
    error.statusCode = 404;
    throw error;
  }
  return notification;
};

const clearAll = async (userId) => {
  await Notification.deleteMany({ userId });
  return { message: 'All notifications cleared' };
};

// ─── Notification Generators (triggered by app events) ───────────

const createNotification = async (userId, data) => {
  return Notification.create({ userId, ...data });
};

/**
 * Called when application status changes
 */
const onStatusChange = async (userId, application, newStatus) => {
  const templates = {
    interview: {
      type: 'interview',
      title: '🎉 Interview Scheduled!',
      message: `Great news! Your application at ${application.company} for ${application.position} has moved to Interview stage.`,
    },
    offer: {
      type: 'offer',
      title: '🏆 Offer Received!',
      message: `Congratulations! You received an offer from ${application.company} for ${application.position}!`,
    },
    rejected: {
      type: 'rejection',
      title: '📋 Application Update',
      message: `Your application at ${application.company} for ${application.position} was not selected. Keep going!`,
    },
    applied: {
      type: 'status_change',
      title: '✅ Application Submitted',
      message: `Your application for ${application.position} at ${application.company} has been marked as Applied.`,
    },
  };

  const template = templates[newStatus];
  if (!template) return null;

  return createNotification(userId, {
    ...template,
    link: `/applications`,
    applicationId: application._id,
    metadata: {
      company: application.company,
      position: application.position,
    },
  });
};

/**
 * Called when a new application is created
 */
const onApplicationCreated = async (userId, application) => {
  return createNotification(userId, {
    type: 'tip',
    title: '📝 Application Added',
    message: `${application.position} at ${application.company} added. Remember to follow up in 5-7 days!`,
    link: '/applications',
    applicationId: application._id,
    metadata: { company: application.company, position: application.position },
  });
};

/**
 * Generate follow-up reminders for applications that haven't been updated
 * Should be called periodically (or on login)
 */
const generateFollowUpReminders = async (userId) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  // Find applications in "applied" status that haven't been updated in 7+ days
  const staleApps = await Application.find({
    userId,
    status: 'applied',
    updatedAt: { $lt: sevenDaysAgo },
  }).limit(5);

  const notifications = [];

  for (const app of staleApps) {
    // Don't create duplicate follow-up for the same app
    const existing = await Notification.findOne({
      userId,
      applicationId: app._id,
      type: 'follow_up',
      createdAt: { $gt: sevenDaysAgo },
    });

    if (!existing) {
      const notification = await createNotification(userId, {
        type: 'follow_up',
        title: '📬 Time to Follow Up',
        message: `It's been 7+ days since you applied to ${app.company} for ${app.position}. Consider sending a follow-up email.`,
        link: '/applications',
        applicationId: app._id,
        metadata: { company: app.company, position: app.position },
      });
      notifications.push(notification);
    }
  }

  return notifications;
};

/**
 * Generate interview reminders for upcoming interviews
 * Called on login or periodically
 */
const generateInterviewReminders = async (userId) => {
  const now = new Date();
  const in48Hours = new Date(Date.now() + 48 * 60 * 60 * 1000);

  // Find applications with interview dates in the next 48 hours
  const upcomingInterviews = await Application.find({
    userId,
    status: 'interview',
    interviewDate: { $gte: now, $lte: in48Hours },
  });

  const notifications = [];

  for (const app of upcomingInterviews) {
    // Don't create duplicate reminders
    const existing = await Notification.findOne({
      userId,
      applicationId: app._id,
      type: 'interview',
      createdAt: { $gt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      title: /Upcoming/,
    });

    if (!existing) {
      const interviewDate = new Date(app.interviewDate);
      const timeStr = interviewDate.toLocaleString('en-US', {
        weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
      });

      const notification = await createNotification(userId, {
        type: 'interview',
        title: '⏰ Upcoming Interview',
        message: `Interview at ${app.company} for ${app.position} is on ${timeStr}. Prepare well!`,
        link: '/applications',
        applicationId: app._id,
        metadata: { company: app.company, position: app.position, date: app.interviewDate },
      });
      notifications.push(notification);
    }
  }

  return notifications;
};

/**
 * Welcome notification for new users
 */
const sendWelcome = async (userId, name) => {
  return createNotification(userId, {
    type: 'welcome',
    title: '👋 Welcome to JobTrackr!',
    message: `Hi ${name}! Start by adding your first job application and uploading your resume. We'll help you track everything.`,
    link: '/applications',
  });
};

module.exports = {
  getAll,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  remove,
  clearAll,
  createNotification,
  onStatusChange,
  onApplicationCreated,
  generateFollowUpReminders,
  generateInterviewReminders,
  sendWelcome,
};
