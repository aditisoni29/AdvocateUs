import express from "express";
import { requireRoles, verifyJwt } from '../../middlewares/auth/auth.middleware.js';
import User from "../../models/User.js";

const router = express.Router();

router.use(verifyJwt, requireRoles('employee','admin','firm','lawyer','attorney','client'));

// GET /api/clients?search=term
router.get('/', async (req, res) => {
  const { search } = req.query;
  let query = { role: { $regex: '^client$', $options: 'i' } };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }
  const Clients = await User
    .find(query)
    .select('-password -refreshToken')
    .lean();
  res.json(Clients);
});

export default router;