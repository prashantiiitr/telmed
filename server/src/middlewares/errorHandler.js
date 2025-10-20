export default function errorHandler(err, req, res, next) {
  // log the error server-side
  console.error('Unhandled error:', err && err.stack ? err.stack : err);
  // send safe message to client
  if (res.headersSent) return next(err);
  return res.status(500).json({ error: 'Internal Server Error' });
}
