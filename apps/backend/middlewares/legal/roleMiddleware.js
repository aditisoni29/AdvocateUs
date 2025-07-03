// middlewares/roleMiddleware.js
export const permitRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user?.role || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ error: "Forbidden: insufficient rights" });
  }
  next();
};
