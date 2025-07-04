const mongoose = require('mongoose');
const { fetchMultipleKanoonQueriesParallel } = require('./src/scrapers/kanoonScraper');

// TODO: Replace with your actual MongoDB connection string
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/advocateus';

async function run() {
  try {
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB.');
    
    console.log('🚀 Starting PARALLEL detection and scraping for all queries...');
    console.log('📊 Will detect all available pages and scrape all data for each query, storing in MongoDB.');
    
    await fetchMultipleKanoonQueriesParallel([
      'contract act',
      'ipc section',
      'constitution article',
      'civil procedure code',
      'criminal procedure code',
      'evidence act',
      'transfer of property act',
      'companies act',
      'income tax act',
      'gst act'
    ]); // null = auto-detect ALL available pages
    
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  } catch (err) {
    console.error('Error running scraper:', err);
    process.exit(1);
  }
}

run().then(() => {
  console.log('✅ All data detected, scraped, and stored in MongoDB!');
  process.exit(0);
});