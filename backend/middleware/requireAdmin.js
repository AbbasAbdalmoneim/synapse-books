// Must be used AFTER `authenticate`, which already loaded the user's role
// (no extra database query needed here).
function requireAdmin(req, res, next) {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
}

module.exports = { requireAdmin };
