const asyncWrapper = require('../middleware/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');
const applicationService = require('../services/applicationService');

// POST /api/applications
const create = asyncWrapper(async (req, res) => {
  const application = await applicationService.create(req.user._id, req.body);
  ApiResponse.created(res, { application });
});

// GET /api/applications
const getAll = asyncWrapper(async (req, res) => {
  const { applications, pagination } = await applicationService.getAll(
    req.user._id,
    req.query
  );
  ApiResponse.success(res, { applications }, 200, pagination);
});

// GET /api/applications/kanban
const getKanban = asyncWrapper(async (req, res) => {
  const columns = await applicationService.getKanban(req.user._id);
  ApiResponse.success(res, { columns });
});

// GET /api/applications/stats
const getStats = asyncWrapper(async (req, res) => {
  const stats = await applicationService.getStats(req.user._id);
  ApiResponse.success(res, { stats });
});

// GET /api/applications/:id
const getById = asyncWrapper(async (req, res) => {
  const application = await applicationService.getById(
    req.user._id,
    req.params.id
  );
  ApiResponse.success(res, { application });
});

// PUT /api/applications/:id
const update = asyncWrapper(async (req, res) => {
  const application = await applicationService.update(
    req.user._id,
    req.params.id,
    req.body
  );
  ApiResponse.success(res, { application });
});

// PATCH /api/applications/:id/status
const updateStatus = asyncWrapper(async (req, res) => {
  const { status, order } = req.body;
  const application = await applicationService.updateStatus(
    req.user._id,
    req.params.id,
    status,
    order
  );
  ApiResponse.success(res, { application });
});

// DELETE /api/applications/:id
const remove = asyncWrapper(async (req, res) => {
  await applicationService.remove(req.user._id, req.params.id);
  ApiResponse.success(res, { message: 'Application deleted' });
});

module.exports = { create, getAll, getKanban, getStats, getById, update, updateStatus, remove };
