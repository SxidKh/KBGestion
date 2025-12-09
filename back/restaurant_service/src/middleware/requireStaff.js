const requireStaff = (req, res, next) => {
  if (!req.user || !["staff", "admin"].includes(req.user.role)) {
    return res.status(403).json({ message: "Accès réservé au staff ou admin" });
  }
  next();
};

module.exports = requireStaff;
