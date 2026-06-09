/**
 * Wraps async route handlers to avoid repetitive try/catch.
 * Usage: router.get('/', asyncWrapper(myController));
 */
const asyncWrapper = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncWrapper;
