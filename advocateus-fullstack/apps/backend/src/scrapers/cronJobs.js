const cron = require('node-cron');
const fetchKanoonDocs = require('./kanoonScraper');

// Example: Search for 'contract act' on Indian Kanoon
const KANOON_SEARCH_URL = 'https://indiankanoon.org/search/?formInput=contract+act';

// Schedule the eLibrary scraper to run every 6 hours
cron.schedule('0 */6 * * *', () => {
  console.log('Running scheduled eLibrary scraper...');
  fetchKanoonDocs(KANOON_SEARCH_URL);
});
