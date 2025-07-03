import LawFirm from "../models/LawFirm.js";
import User from "../models/User.js";

// Create a new law firm
export const createLawFirm = async (req, res) => {
  try {
    const lawFirm = await LawFirm.create(req.body);
    res.status(201).json(lawFirm);
  } catch (err) {
    res.status(400).json({ error: "Failed to create law firm" });
  }
};

// Update law firm details
export const updateLawFirm = async (req, res) => {
  try {
    const updatedFirm = await LawFirm.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedFirm);
  } catch (err) {
    res.status(400).json({ error: "Failed to update law firm" });
  }
};

// Invite users to law firm
export const inviteUserToFirm = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.body.userId, { lawFirm: req.params.id });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: "Failed to invite user" });
  }
};