import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import axios from 'axios';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import csrf from 'csurf';
import express from 'express';
import helmet from 'helmet';
import http from 'http';
import { Server as SocketServer } from 'socket.io';
import onlineLawyers from './utils/legal/onlineLawyers.js'; // adjust path if needed
import { verifySocketJwt } from './utils/verifySocketJwt.js';



// --- Legal routes (v1) ---
import appointmentRoutesV1 from './routes/appointmentRoutes.js';
import authRoutesV1 from './routes/auth.js';
import availabilityRoutesV1 from './routes/availabilityRoutes.js';
import calendarRoutesV1 from './routes/calendarEventRoutes.js';
import causeListRoutes from './routes/causelistRoutes.js';
import invoiceRoutesV1 from './routes/invoice.js';
import lawyerRoutesV1 from './routes/legal/Lawyer.js';
import attachmentRoutes from './routes/legal/attachmentRoutes.js';
import CartRouter from './routes/legal/cart.router.js';
import caseRoutes from './routes/legal/caseRoutes.js';
import clientDocumentRoutes from './routes/legal/clientDocuments.js';
import clientRoutes from './routes/legal/clientRoutes.js';
import compressRouter from './routes/legal/compress.route.js';
import convertRouter from './routes/legal/convert.routes.js';
import documentRoutesV1 from './routes/legal/document.routes.js';
import genRouter from './routes/legal/gen.routes.js';
import imageRoutes from './routes/legal/image.routes.js';
import lawFirmRoutes from './routes/legal/lawFirmRoutes.js';
import mergePDFHandler from './routes/legal/merge.route.js';
import splitPDFHandler from './routes/legal/split.route.js';
import timeRoutes from './routes/legal/timeRoutes.js';
import versionRoutes from './routes/legal/version.routes.js';
import videoRoutes from './routes/legal/video.routes.js';
import paymentRoutesV1 from './routes/paymentRoutes.js';
import whatsappRoutes from './routes/whatsappRoutes.js';



import chatRoutes from './routes/legal/chat.routes.js';
import messageRoutes from './routes/legal/messageRoutes.js';

// --- Client routes ---
import appointments from './routes/appointmentRoutes.js';
import calendarEventRoutes from './routes/calendarEventRoutes.js';
import authRoutes from './routes/client/authRoutes.js';
import coeditRouter from './routes/client/coedit.js';
import documentsRouter from './routes/client/documents.js';
import foldersRouter from './routes/client/folders.js';
import lawyers from './routes/client/lawyerRoutes.js';
import rulesRouter from './routes/client/rules.js';
import shareableLinks from './routes/client/shareableLinks.js';
import invoiceRoutes from './routes/invoice.js';
// import path from 'path';
import fs from 'fs';

import socketRcsHandler from './services/legal/socketRcsHandler.js';


const app = express();
const PORT = process.env.PORT || 5001;

// Global logger for all requests
app.use((req, res, next) => {
  console.log(`[GLOBAL LOGGER] ${req.method} ${req.originalUrl}`);
  next();
});

// CORS configuration
const ALLOWED_ORIGINS = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map(o => o.trim())
  : [ process.env.NODE_ENV === 'production' ? process.env.FRONTEND_URL : 'http://localhost:3000' ];

app.use(cors({
  origin: (origin, callback) => {
    console.log('[CORS DEBUG] Incoming origin:', origin);
    // Always allow requests with no origin (proxy, curl, etc.)
    if (!origin) return callback(null, true);
    // Always allow localhost:3000 and localhost:5001
    if (
      origin.startsWith('http://localhost:3000') ||
      origin.startsWith('http://localhost:5001')
    ) {
      return callback(null, true);
    }
    // Allow any origins in CORS_ORIGINS
    if (ALLOWED_ORIGINS && ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'ngrok-skip-browser-warning',
    'X-Requested-With',
    'Accept',
    'X-CSRF-Token' // <-- Added for CORS preflight
  ],
  credentials: true
}));

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  crossOriginOpenerPolicy: { policy: 'unsafe-none' }
}));

// Parsers, static files, cookies
app.use(cookieParser(process.env.COOKIE_SECRET || 'secret-key'));
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));
app.use(express.static(path.join(process.cwd(), 'public')));
// app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// CSRF protection for non-API routes
const csrfProtection = csrf({ cookie: { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 3600 } });
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  csrfProtection(req, res, next);
});

// Root endpoint
app.get('/', (req, res) => res.send('Welcome to AdvocateUS API'));

// Create HTTP server and Socket.IO
const server = http.createServer(app);
const io = new SocketServer(server, {
  cors: { origin: ALLOWED_ORIGINS, methods: ['GET','POST','PATCH','DELETE'] },
  path: '/socket.io'
});







// Socket.IO JWT authentication middleware
io.use(async (socket, next) => {
  try {
    // Debug: log the full handshake
    console.log('[Socket.IO Auth] handshake:', socket.handshake);
    // Always extract token from socket.handshake.auth.token (matches frontend)
    const token = socket.handshake.query?.token;
    console.log('[Socket.IO Auth] Received token:', token);
    if (!token) {
      return next(new Error('Unauthorized: No token provided'));
    }
    const user = await verifySocketJwt(token);
    socket.user = user; // Attach user to socket
    next();
  } catch (err) {
    next(new Error('Authentication error: ' + err.message));
  }
});


// Attach io to req
app.use((req, res, next) => { req.io = io; next(); });


// Socket.IO handlers
const socketToLawyer = new Map();
io.on('connection', socket => {
  console.log('Socket connected:', socket.id);


 // When a lawyer comes online
socket.on('lawyerOnline', (lawyerId) => {
  console.log('lawyerOnline received', lawyerId);
  if (lawyerId) {
    onlineLawyers.add(lawyerId);
    socketToLawyer.set(socket.id, lawyerId);
    console.log('Current onlineLawyers:', Array.from(onlineLawyers));
    console.log('Broadcasting lawyerStatusChanged', { lawyerId, status: 'online' });
    io.emit('lawyerStatusChanged', { lawyerId, status: 'online' });
  }
});


// When a lawyer explicitly goes offline
socket.on('lawyerOffline', (lawyerId) => {
  console.log('lawyerOffline received', lawyerId);
  if (lawyerId) {
    onlineLawyers.delete(lawyerId);
    // Remove mapping
    for (const [sid, lid] of socketToLawyer.entries()) {
      if (lid === lawyerId) socketToLawyer.delete(sid);
    }
    console.log('Current onlineLawyers:', Array.from(onlineLawyers));
    console.log('Broadcasting lawyerStatusChanged', { lawyerId, status: 'offline' });
    io.emit('lawyerStatusChanged', { lawyerId, status: 'offline' });
  }
});


  // Legal events
  socket.on('joinLawyerRoom', id => socket.join(`lawyer_${id}`));
  socket.on('leaveLawyerRoom', id => socket.leave(`lawyer_${id}`));
  socket.on('createEvent', async data => {
    try {
      const EventModel = (await import('./models/modal.Event.js')).default;
      const event = new EventModel(data);
      await event.save();
      socket.emit('eventCreated', { success: true, event });
    } catch (err) {
      socket.emit('eventCreated', { success: false, error: err.message });
    }
  });

  // Client events
  socket.on('joinDoc', docId => socket.join(docId));
  socket.on('leaveDoc', docId => socket.leave(docId));
  // On disconnect, clean up
  socket.on('disconnect', () => {
    const lawyerId = socketToLawyer.get(socket.id);
    if (lawyerId) {
      onlineLawyers.delete(lawyerId);
      socketToLawyer.delete(socket.id);
    }
    console.log('Socket disconnected:', socket.id);
  });

  
  // RCS (real-time chat) event handlers
  socketRcsHandler(io, socket);
});

// --- Mount Legal routes under /api/v1 ---
app.use('/api/v1/calendar', calendarRoutesV1);
app.use('/api/v1/client-docs', clientDocumentRoutes);
app.use('/api/v1/clients', clientDocumentRoutes);
app.use('/api/v1/availability', availabilityRoutesV1);
app.use('/api/v1/clients', clientRoutes);
app.use('/api/v1/videos', videoRoutes);
app.use('/api/v1/image', imageRoutes);
app.use('/api/v1/documents', documentRoutesV1);
app.use('/api/v1/convert', convertRouter);
app.use('/api/v1/merge', mergePDFHandler);
app.use('/api/v1/compress', compressRouter);
app.use('/api/v1/split', splitPDFHandler);
app.use('/api/v1/gen', genRouter);
app.use('/api/v1/documentGeneration', genRouter);
app.use('/api/v1/invoices', invoiceRoutesV1);
app.use('/api/v1/documents/version', versionRoutes);
app.use('/api/v1/appointments', appointmentRoutesV1);
app.use('/api/v1/attachments', attachmentRoutes);
app.use('/api/v1/auth', authRoutesV1); // Legal auth routes (register, login, etc.)
app.use('/api/v1/lawyers', lawyerRoutesV1);
app.use('/api/v1/causelists', causeListRoutes);
app.use('/api/v1/cases', caseRoutes);
app.use('/api/v1/cart', CartRouter);
app.use('/api/v1/payment', paymentRoutesV1);
app.use('/api/v1/time', timeRoutes);
app.use('/api/v1/whatsapp', whatsappRoutes);
app.use('/api/v1/lawfirms', lawFirmRoutes);
app.use('/api/v1/chat', chatRoutes);


app.use('/api/v1/messages', messageRoutes);

// --- Mount Client routes under /api ---
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));


// --- Client routes ---
app.use('/api/invoices', invoiceRoutes);
app.use('/api/auth', authRoutes); // Client auth routes (signup, login, etc.)
app.use('/api/appointments', appointments);
app.use('/api/lawyers', lawyers);
app.use('/api/calendarevent', calendarEventRoutes);
app.use('/api/documents', documentsRouter);
app.use('/api/folders', foldersRouter);
app.use('/api/rules', rulesRouter);
app.use('/api', shareableLinks);
app.use('/api/documents/coedit', coeditRouter);

// Chatbot endpoint
app.post('/api/chatbot/query', async (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: 'Missing "query"' });
  try {
    const { data } = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      { model: 'openrouter/auto', messages: [{ role: 'user', content: query }], max_tokens: 150 },
      { headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:3000/',
        'X-Title': 'YourKicks Chatbot'
      }}
    );
    res.json({ reply: data.choices[0].message.content });
  } catch (err) {
    console.error('Chatbot Error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Chatbot API failure' });
  }
});

// Serve React frontend in production
if (process.env.NODE_ENV === 'production') {
  const frontendPath = path.join(process.cwd(), 'frontend', 'build');
  app.use(express.static(frontendPath));

  app.get('*', (req, res) => {
    const indexFile = path.join(frontendPath, 'index.html');
    if (fs.existsSync(indexFile)) {
      res.sendFile(indexFile);
    } else {
      res.status(404).send('React build not found.');
    }
  });
}

// Global error handler
app.use((err, req, res, next) => {
  console.error('[GLOBAL ERROR HANDLER]', {
    message: err.message,
    status: err.statusCode || err.status || 500,
    stack: err.stack
  });
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }
  const status = err.statusCode || err.status || 500;
  res.status(status).json({ success: false, message: err.message || 'Internal server error' });
});

export { io, server };

