const Application = require('../models/Application');
const notificationService = require('./notificationService');

/**
 * Create a new job application
 */
const create = async (userId, data) => {
  const application = await Application.create({ ...data, userId });

  // Fire-and-forget notification
  notificationService.onApplicationCreated(userId, application).catch(() => {});

  return application;
};

/**
 * Get all applications for a user (with optional filters)
 */
const getAll = async (userId, query = {}) => {
  const { status, search, sort = '-createdAt', page = 1, limit = 50 } = query;

  const filter = { userId };

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (search) {
    filter.$or = [
      { company: { $regex: search, $options: 'i' } },
      { position: { $regex: search, $options: 'i' } },
      { location: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Application.countDocuments(filter),
  ]);

  return {
    applications,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit)),
    },
  };
};

/**
 * Get applications grouped by status (for Kanban board)
 */
const getKanban = async (userId) => {
  const applications = await Application.find({ userId })
    .sort({ order: 1, createdAt: -1 })
    .lean();

  const columns = {
    saved: [],
    applied: [],
    interview: [],
    offer: [],
    rejected: [],
  };

  applications.forEach((app) => {
    if (columns[app.status]) {
      columns[app.status].push(app);
    }
  });

  return columns;
};

/**
 * Get single application by ID
 */
const getById = async (userId, applicationId) => {
  const application = await Application.findOne({
    _id: applicationId,
    userId,
  }).populate('resumeUsed', 'fileName parsedSkills');

  if (!application) {
    const error = new Error('Application not found');
    error.statusCode = 404;
    throw error;
  }

  return application;
};

/**
 * Update an application
 */
const update = async (userId, applicationId, updates) => {
  const application = await Application.findOneAndUpdate(
    { _id: applicationId, userId },
    updates,
    { new: true, runValidators: true }
  );

  if (!application) {
    const error = new Error('Application not found');
    error.statusCode = 404;
    throw error;
  }

  return application;
};

/**
 * Update application status (Kanban drag-and-drop)
 */
const updateStatus = async (userId, applicationId, status, order) => {
  const application = await Application.findOneAndUpdate(
    { _id: applicationId, userId },
    { status, ...(order !== undefined && { order }) },
    { new: true, runValidators: true }
  );

  if (!application) {
    const error = new Error('Application not found');
    error.statusCode = 404;
    throw error;
  }

  // Fire-and-forget notification on status change
  notificationService.onStatusChange(userId, application, status).catch(() => {});

  return application;
};

/**
 * Delete an application
 */
const remove = async (userId, applicationId) => {
  const application = await Application.findOneAndDelete({
    _id: applicationId,
    userId,
  });

  if (!application) {
    const error = new Error('Application not found');
    error.statusCode = 404;
    throw error;
  }

  return application;
};

/**
 * Get application stats for dashboard
 */
const getStats = async (userId) => {
  const stats = await Application.aggregate([
    { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString(userId.toString()) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  // Get monthly application counts for timeline chart
  const timeline = await Application.aggregate([
    { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString(userId.toString()) } },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    { $limit: 12 },
  ]);

  const statusMap = { saved: 0, applied: 0, interview: 0, offer: 0, rejected: 0 };
  stats.forEach((s) => {
    statusMap[s._id] = s.count;
  });

  return {
    statusBreakdown: statusMap,
    total: Object.values(statusMap).reduce((a, b) => a + b, 0),
    timeline: timeline.map((t) => ({
      month: `${t._id.year}-${String(t._id.month).padStart(2, '0')}`,
      count: t.count,
    })),
  };
};

module.exports = { create, getAll, getKanban, getById, update, updateStatus, remove, getStats };
