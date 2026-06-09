const asyncWrapper = require('../middleware/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');
const resumeService = require('../services/resumeService');

// POST /api/resumes/upload
const upload = asyncWrapper(async (req, res) => {
  const resume = await resumeService.uploadResume(req.user._id, req.file);
  ApiResponse.created(res, { resume });
});

// GET /api/resumes
const getAll = asyncWrapper(async (req, res) => {
  const resumes = await resumeService.getUserResumes(req.user._id);
  ApiResponse.success(res, { resumes });
});

// GET /api/resumes/:id
const getById = asyncWrapper(async (req, res) => {
  const resume = await resumeService.getById(req.user._id, req.params.id);
  ApiResponse.success(res, { resume });
});

// DELETE /api/resumes/:id
const remove = asyncWrapper(async (req, res) => {
  await resumeService.remove(req.user._id, req.params.id);
  ApiResponse.success(res, { message: 'Resume deleted' });
});

// PATCH /api/resumes/:id/default
const setDefault = asyncWrapper(async (req, res) => {
  const resume = await resumeService.setDefault(req.user._id, req.params.id);
  ApiResponse.success(res, { resume });
});

module.exports = { upload, getAll, getById, remove, setDefault };
