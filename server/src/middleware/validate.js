const { ZodError } = require('zod');

/**
 * Zod-based request validation middleware.
 * Usage: router.post('/', validate(myZodSchema), controller)
 */
const validate = (schema) => (req, _res, next) => {
  try {
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    next();
  } catch (err) {
    if (err instanceof ZodError) {
      const error = new Error('Validation failed');
      error.statusCode = 400;
      error.message = err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
      next(error);
    } else {
      next(err);
    }
  }
};

module.exports = validate;
