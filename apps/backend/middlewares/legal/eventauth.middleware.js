// src/middlewares/eventAuth.middleware.js

export default function eventAuthMiddleware(req, res, next) {
  // For now, skip all JWT checks and pretend we're logged in as employee 123
  req.user = {
    id:         "123",
    employeeId: "123",
    role:       "employee"
  };
  next();
}
