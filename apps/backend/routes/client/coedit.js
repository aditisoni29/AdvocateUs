// src/routes/coedit.js
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { Document } from '../models/index.js';

const router = express.Router();
const { ObjectId } = mongoose.Types;

// GET /api/documents/:docId/coedit-url
// Returns an OnlyOffice editor iframe URL for co-editing
router.get('/:docId/coedit-url', async (req, res, next) => {
  try {
    const { docId } = req.params;
    if (!ObjectId.isValid(docId)) {
      return res.status(400).json({ message: 'Invalid document ID.' });
    }
    const doc = await Document.findById(docId);
    if (!doc) return res.status(404).json({ message: 'Document not found' });

    // Check permissions: only owner or shared with edit
    const isOwner = doc.ownerId.equals(req.user.id);
    const canEdit = doc.sharedWith.some(
      s => s.userId.equals(req.user.id) && s.permission === 'edit'
    );
    if (!isOwner && !canEdit) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // Generate signed JWT for OnlyOffice
    const payload = {
      docKey: doc._id.toString(),
      user: { id: req.user.id, name: req.user.name },
      permissions: { edit: true }
    };
    const token = jwt.sign(payload, process.env.ONLYOFFICE_JWT_SECRET, {
      expiresIn: '1h'
    });

    // Build iframe URL
    const docUrl = doc.url; // assume public or signed elsewhere
    const editorConfig = new URLSearchParams({
      token,
      fileUrl: docUrl,
      userId: req.user.id,
      lang: 'en',
      customization: JSON.stringify({
        mode: 'edit',
        user: { id: req.user.id, name: req.user.name }
      })
    });
    const coeditUrl = `${process.env.ONLYOFFICE_SERVER_URL}/web-apps/apps/api/documents/editor?${editorConfig}`;

    res.json({ coeditUrl });
  } catch (err) {
    next(err);
  }
});

export default router;
