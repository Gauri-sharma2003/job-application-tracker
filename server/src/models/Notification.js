const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        'follow_up',        // Reminder to follow up on an application
        'interview',        // Upcoming interview reminder
        'deadline',         // Application deadline approaching
        'status_change',    // Application status updated
        'offer',            // Received an offer
        'rejection',        // Application rejected
        'welcome',          // Welcome notification
        'tip',              // Job search tip
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    read: {
      type: Boolean,
      default: false,
      index: true,
    },
    // Link to navigate to when clicked
    link: {
      type: String,
      default: '',
    },
    // Reference to related application (optional)
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      default: null,
    },
    // Extra metadata (e.g., interview date, company name)
    metadata: {
      company: String,
      position: String,
      date: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient queries (user's unread notifications)
notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

// Auto-delete old notifications after 30 days
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

module.exports = mongoose.model('Notification', notificationSchema);
