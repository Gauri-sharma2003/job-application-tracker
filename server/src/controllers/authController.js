const asyncWrapper = require('../middleware/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');
const authService = require('../services/authService');

// POST /api/auth/register
const register = asyncWrapper(async (req, res) => {
  const { name, email, password } = req.body;
  const data = await authService.register({ name, email, password });
  ApiResponse.created(res, data);
});

// POST /api/auth/login
const login = asyncWrapper(async (req, res) => {
  const { email, password } = req.body;
  const data = await authService.login({ email, password });
  ApiResponse.success(res, data);
});

// POST /api/auth/refresh
const refresh = asyncWrapper(async (req, res) => {
  const { refreshToken } = req.body;
  const tokens = await authService.refreshAccessToken(refreshToken);
  ApiResponse.success(res, tokens);
});

// POST /api/auth/logout
const logout = asyncWrapper(async (req, res) => {
  await authService.logout(req.user._id);
  ApiResponse.success(res, { message: 'Logged out successfully' });
});

// GET /api/auth/me
const getMe = asyncWrapper(async (req, res) => {
  const user = await authService.getProfile(req.user._id);
  ApiResponse.success(res, { user });
});

// PUT /api/auth/me
const updateMe = asyncWrapper(async (req, res) => {
  const user = await authService.updateProfile(req.user._id, req.body);
  ApiResponse.success(res, { user });
});

module.exports = { register, login, refresh, logout, getMe, updateMe };
