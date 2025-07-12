// src/routes/document.routes.js
import express from 'express';
import {
  addAnnotation,
  addVersion,
  getAllDocuments,
  getDocumentById,
  getDocumentSignedUrl,
  getVersionHistory,
  rollbackDocumentHandler,
  signDocument,
  uploadDocument
} from '../../controllers/document.controller.js';
import { requireRoles, verifyJwt } from '../../middlewares/auth/auth.middleware.js';
import { uploadTemp } from '../../middlewares/legal/multer.middleware.js';

const router = express.Router();

// Require authentication only (temporarily remove role check for debugging)
router.use(verifyJwt);

// Debug endpoint to check user info
router.get('/debug/user', (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      email: req.user.email,
      role: req.user.role
    }
  });
});

// 1) Upload a new document
//    POST /api/v1/documents/upload
router.post(
  '/upload',
  uploadTemp.single('file'),
  uploadDocument
);

// 2) List all documents
//    GET /api/v1/documents
router.get(
  '/',
  getAllDocuments
);

// 3) Get a single document by ID
//    GET /api/v1/documents/:id
router.get(
  '/:id',
  getDocumentById
);

// 4) Add an annotation to a document
//    POST /api/v1/documents/:id/annotate
router.post(
  '/:id/annotate',
  addAnnotation
);

// 5) Sign a document
//    POST /api/v1/documents/:id/sign
router.post(
  '/:id/sign',
  signDocument
);

// 6) Upload a new version of an existing document
//    POST /api/v1/documents/:id/version
router.post(
  '/:id/version',
  uploadTemp.single('file'),
  addVersion
);

// 7) Get a signed URL for the "live" file
//    GET /api/v1/documents/:id/view
router.get(
  '/:id/view',
  getDocumentSignedUrl
);

// 8) Get version history array
//    GET /api/v1/documents/:id/versions
router.get(
  '/:id/versions',
  getVersionHistory
);

// 9) Roll back to a specific version
//    POST /api/v1/documents/:id/versions/:versionId/rollback
router.post(
  '/:id/versions/:versionId/rollback',
  rollbackDocumentHandler
);

export default router;
