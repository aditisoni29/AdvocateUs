import dotenv from "dotenv";
import path from 'path';
import { fileURLToPath } from 'url';
import { server } from "./app.js";
// import { setupSocketServer } from "./services/socketService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });


//Initialze socket.io
// setupSocketServer(server); 

import connectDB, { closeConnection } from './config/database.js';
import "./jobs/legal/causelistReminders.js";
import "./jobs/legal/fetchCauselists.js";
import { startCaseSync } from "./jobs/legal/syncCases.js"; //this is where it starts🌿
import "./utils/legal/reminderCron.js";

const PORT = process.env.PORT || 5001;

connectDB().then(async() => {
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  try {
      await startCaseSync();
      console.log("🔄 Case sync job started");
    } catch (err) {
      console.error("❌ Failed to start case sync:", err);
    }
}).catch(err => {
  console.error('DB connection failed:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down...');
  server.close(async () => {
    await closeConnection();
    console.log('Server & DB closed.');
    process.exit(0);
  });
});
  