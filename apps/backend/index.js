// import dotenv from "dotenv";
// dotenv.config({ path: "./.env" });

// import { server } from "./app.js";
// import connectDB from "./db/index.js";
// import "./jobs/causelistReminders.js";
// import "./jobs/fetchCauselists.js";
// import "./utils/reminderCron.js";

// import { startCaseSync } from "./jobs/syncCases.js"; //this is where it starts🌿

// const PORT = process.env.PORT || 8000;

// connectDB()
//   .then(async () => {
//     console.log("✅ MongoDB connected");

//     // Start the background case-sync job once
//     try {
//       await startCaseSync();
//       console.log("🔄 Case sync job started");
//     } catch (err) {
//       console.error("❌ Failed to start case sync:", err);
//     }

//     server.listen(PORT, () => {
//       console.log(`⚙️ Server running on port ${PORT}`);
//     });
//   })
//   .catch((err) => {
//     console.error("❌ MONGO db connection failed !!!", err);
//     process.exit(1);
//   });
