/**
 * Consistent API response helper.
 * Every endpoint returns { success, data/error, meta? }
 */

class ApiResponse {
  static success(res, data = {}, statusCode = 200, meta = null) {
    const payload = { success: true, data };
    if (meta) payload.meta = meta;
    return res.status(statusCode).json(payload);
  }

  static created(res, data = {}) {
    return res.status(201).json({ success: true, data });
  }

  static error(res, message = 'Something went wrong', statusCode = 500, errors = null) {
    const payload = { success: false, error: message };
    if (errors) payload.errors = errors;
    return res.status(statusCode).json(payload);
  }
}

module.exports = ApiResponse;
