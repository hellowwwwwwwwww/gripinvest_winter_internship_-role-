
function errorHandler(err, req, res, next) {
  // simple error formatting
  const code = err.status || 400;
  res.locals.errorMessage = err.message || 'Server error';
  res.status(code).json({ error: err.message || 'Server error' });
}
module.exports = { errorHandler };
