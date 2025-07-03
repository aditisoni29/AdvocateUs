const mongoose = require('mongoose');
const fetchKanoonDocs = require('./src/scrapers/kanoonScraper');

// TODO: Replace with your actual MongoDB connection string
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/advocateus';

async function run() {
  try {
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB.');
    await fetchKanoonDocs('https://indiankanoon.org/search/?formInput=contract+act');
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  } catch (err) {
    console.error('Error running scraper:', err);
    process.exit(1);
  }
}

run().then(() => {
  console.log('Scraper run complete.');
  process.exit(0);
}); 