// import axios from 'axios';
// import cookieParser from 'cookie-parser';
// import cors from 'cors';
// import csrf from 'csurf';
// import dotenv from 'dotenv';
// import express from 'express';
// import helmet from 'helmet';
// import http from 'http';
// import path from 'path';
// import { Server as SocketServer } from 'socket.io';

// import connectDB, { closeConnection } from './src/config/database.js';
// import appointments from './src/routes/appointmentRoutes.js';
// import auth from './src/routes/authRoutes.js';
// import calendarEventRoutes from './src/routes/calendarEventRoutes.js';
// import coeditRouter from './src/routes/coedit.js';
// import documentsRouter from './src/routes/documents.js';
// import foldersRouter from './src/routes/folders.js';
// import invoiceRoutes from './src/routes/invoice.js';
// import lawyers from './src/routes/lawyerRoutes.js';
// import paymentRoutes from './src/routes/paymentRoutes.js';
// import rulesRouter from './src/routes/rules.js';
// import shareableLinks from './src/routes/shareableLinks.js';

// dotenv.config();

// const app = express();
// const PORT = process.env.PORT || 5001;

// // Wrap in HTTP server for Socket.IO
// const httpServer = http.createServer(app);
// const io = new SocketServer(httpServer, {
//   cors: {
//     origin: process.env.NODE_ENV === 'production'
//       ? process.env.FRONTEND_URL
//       : 'http://localhost:3000',
//     methods: ['GET','POST'],
//     credentials: true
//   }
// });

// // Make io available in all routes via req.io
// app.use((req, res, next) => {
//   req.io = io;
//   next();
// });

// // Socket.IO connection handling
// io.on('connection', socket => {
//   console.log('Socket connected:', socket.id);
//   socket.on('joinDoc', docId => {
//     socket.join(docId);
//   });
//   socket.on('leaveDoc', docId => {
//     socket.leave(docId);
//   });
//   socket.on('disconnect', () => {
//     console.log('Socket disconnected:', socket.id);
//   });
// });

// // Validate required ENV vars
// const required = ['MONGODB_URI','JWT_SECRET','OPENROUTER_API_KEY','S3_BUCKET'];
// const missing = required.filter(v => !process.env[v]);
// if (missing.length) {
//   console.error('Missing ENV vars:', missing.join(', '));
//   process.exit(1);
// }

// // Security & parsers
// app.use(helmet({
//   crossOriginResourcePolicy: { policy: 'cross-origin' },
//   crossOriginOpenerPolicy: { policy: 'unsafe-none' }
// }));
// app.use(cookieParser(process.env.COOKIE_SECRET || 'secret-key'));
// app.use(cors({
//   origin: process.env.NODE_ENV === 'production'
//     ? process.env.FRONTEND_URL
//     : ['http://localhost:3000'],
//   credentials: true,
// }));
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
// app.use('/uploads',
//   express.static(path.join(path.dirname(new URL(import.meta.url).pathname), 'uploads'))
// );

// // CSRF protection (skip API routes)
// const csrfProtection = csrf({
//   cookie: { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 3600 }
// });
// app.use((req, res, next) => {
//   if (req.path.startsWith('/api/')) return next();
//   csrfProtection(req, res, next);
// });

// // Mount routes
// app.use('/payment', paymentRoutes);
// app.use('/api/invoices', invoiceRoutes);
// app.use('/api/auth', auth);
// app.use('/api/appointments', appointments);
// app.use('/api/lawyers', lawyers);
// app.use('/api/calendarevent', calendarEventRoutes);
// app.use('/api/documents', documentsRouter);
// app.use('/api/folders', foldersRouter);
// app.use('/api/rules', rulesRouter);
// app.use('/api', shareableLinks);
// app.use('/api/documents', coeditRouter);


// // Chatbot route
// app.post('/api/chatbot/query', async (req, res) => {
//   const { query } = req.body;
//   if (!query) return res.status(400).json({ error: 'Missing "query"' });
//   try {
//     const { data } = await axios.post(
//       'https://openrouter.ai/api/v1/chat/completions',
//       { model: 'openai/gpt-3.5-turbo', messages:[{role:'user',content:query}], max_tokens:150 },
//       { headers: {
//         Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
//         'Content-Type':'application/json',
//         'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:3000/',
//         'X-Title': 'YourKicks Chatbot'
//       }}
//     );
//     res.json({ reply: data.choices[0].message.content });
//   } catch (err) {
//     console.error('Chatbot Error:', err.response?.data || err.message);
//     res.status(500).json({ error: 'Chatbot API failure' });
//   }
// });

// // Health check & global error handler
// app.get('/', (req, res) => res.send('Backend running successfully ✅'));
// app.use((err, req, res, next) => {
//   if (err.code === 'EBADCSRFTOKEN') {
//     console.error('CSRF failed:', err);
//     return res.status(403).json({ error: 'Invalid CSRF token' });
//   }
//   console.error('Server error:', err);
//   res.status(500).json({ error: 'Internal server error' });
// });

// // Connect DB then start HTTP server
// connectDB().then(() => {
//   httpServer.listen(PORT, () => {
//     console.log(`✅ Backend & Socket.IO running at http://localhost:${PORT}`);
//   });
// }).catch(err => {
//   console.error('DB connection failed:', err);
//   process.exit(1);
// });

// // Graceful shutdown
// process.on('SIGINT', async () => {
//   console.log('SIGINT received. Shutting down...');
//   httpServer.close(async () => {
//     await closeConnection();
//     console.log('Server & DB closed.');
//     process.exit(0);
//   });
// });




//now lawfirm
// import cookieParser from "cookie-parser";
// import cors from "cors";
// import dotenv from "dotenv";
// import express from "express";
// import http from "http";
// import path from "path";
// import { Server as SocketIOServer } from "socket.io";



// // Load environment variables
// dotenv.config();


// const app = express();

// // Root route
// app.get("/", (req, res) => {
//   res.send("Welcome to AdvocateUS API");
// });

// // CORS setup
// const ALLOWED_ORIGINS = process.env.CORS_ORIGINS
//   ? process.env.CORS_ORIGINS.split(',').map(o => o.trim())
//   : [];

// app.use(cors({
//   origin(origin, callback) {
//     if (!origin || ALLOWED_ORIGINS.includes(origin)) {
//       return callback(null, true);
//     }
//     return callback(new Error('Not allowed by CORS'));
//   },
//   methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
//   allowedHeaders: ["Content-Type", "Authorization", "ngrok-skip-browser-warning", "X-Requested-With", "Accept"],
//   credentials: true
// }));

// // Payload parsers
// app.use("/api/v1/payment/webhook", express.raw({ type: "application/json" }));
// app.use(express.json({ limit: "16kb" }));
// app.use(express.urlencoded({ extended: true, limit: "16kb" }));
// app.use(express.static("public"));
// app.use(cookieParser());

// // Create HTTP server
// const server = http.createServer(app);

// // Initialize Socket.IO
// const io = new SocketIOServer(server, {
//   path: "/api/v1/socket.io",
//   cors: {
//     origin: ALLOWED_ORIGINS,
//     methods: ["GET", "POST", "PATCH", "DELETE"]
//   }
// });

// // Socket.IO connection handler
// io.on("connection", (socket) => {
//   socket.on("joinLawyerRoom", (lawyerId) => {
//     socket.join(`lawyer_${lawyerId}`);
//   });

//   socket.on("leaveLawyerRoom", (lawyerId) => {
//     socket.leave(`lawyer_${lawyerId}`);
//   });

//   // Calendar event creation
//   socket.on("createEvent", async (eventData) => {
//     try {
//       const EventModel = (await import('./models/modal.Event.js')).default;
//       const newEvent = new EventModel(eventData);
//       await newEvent.save();
//       socket.emit("eventCreated", { success: true, event: newEvent });
//     } catch (error) {
//       socket.emit("eventCreated", { success: false, error: error.message });
//     }
//   });
// });

// // Import and mount routes
// // ✅ Import routes
// import appointmentRoutes from "./routes/appointmentRoutes.js";
// import attachmentRoutes from "./routes/attachmentRoutes.js";
// import authRoutes from "./routes/auth.js";
// import availabilityRoutes from "./routes/availabilityRoutes.js";
// import calendarRoutes from "./routes/calendareventRoute.js";
// import CartRouter from "./routes/cart.router.js";
// import caseRoutes from "./routes/caseRoutes.js";
// import causeListRoutes from "./routes/causelistRoutes.js";
// import clientDocumentRoutes from './routes/clientDocuments.js';
// import clientRoutes from "./routes/clientRoutes.js";
// import compressRouter from "./routes/compress.route.js";
// import convertRouter from "./routes/convert.routes.js";
// import documentRoutes from "./routes/document.routes.js";
// import genRouter from "./routes/gen.routes.js";
// import imageRoutes from "./routes/image.routes.js";
// import invoiceRoutes from './routes/invoice.js';
// import lawyerRoutes from "./routes/Lawyer.js";
// import mergePDFHandler from "./routes/merge.route.js";
// import paymentRoutes from "./routes/paymentRoutes.js";
// import splitPDFHandler from "./routes/split.route.js";
// import timeRoutes from "./routes/timeRoutes.js";
// import versionRoutes from "./routes/version.routes.js";
// import videoRoutes from "./routes/video.routes.js";
// import whatsappRoutes from "./routes/whatsappRoutes.js";





// // ✅ Mount routes
// //app.use("/api/v1/users", UserRouter);
// app.use("/api/v1/calendar", calendarRoutes);
// app.use("/api/v1/client-docs", clientDocumentRoutes);
// app.use('/client-docs', clientDocumentRoutes);
// app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
// app.use("/api/v1/clients", clientRoutes);
// app.use('/api/v1/availability', availabilityRoutes);

// app.use("/api/v1/videos", videoRoutes);
// app.use("/api/v1/image", imageRoutes);
// app.use("/api/v1/documents", documentRoutes);
// app.use("/api/v1/convert", convertRouter);
// app.use("/api/v1/merge", mergePDFHandler);
// app.use("/api/v1/compress", compressRouter);
// app.use("/api/v1/split", splitPDFHandler);
// app.use("/api/v1/gen", genRouter);
// app.use("/api/v1/documentGeneration", genRouter);
// app.use("/api/v1/invoices", invoiceRoutes);
// app.use("/api/v1/documents/version", versionRoutes);
// app.use("/api/v1/availability", availabilityRoutes);
// app.use("/api/v1/appointments", appointmentRoutes);
// app.use("/api/v1/attachments", attachmentRoutes);
// app.use("/api/v1/auth", authRoutes);
// app.use("/api/v1/lawyers", lawyerRoutes);
// app.use("/api/v1/causelists", causeListRoutes);
// app.use("/api/v1/cases", caseRoutes);
// app.use("/api/v1/cart", CartRouter);
// app.use("/api/v1/payment", paymentRoutes);
// app.use("/api/v1/time", timeRoutes);
// app.use("/api/v1/whatsapp", whatsappRoutes);


// // catch-all error handler
// app.use((err, req, res, next) => {
//   console.error(err);
//   const status = err.statusCode || 500;
//   const message = err.message || "Internal server error";
//   res.status(status).json({ success: false, message });
// });


// console.log("Server file loaded");

// export { app, io, server };

