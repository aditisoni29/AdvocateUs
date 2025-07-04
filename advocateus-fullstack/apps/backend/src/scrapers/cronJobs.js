const cron = require('node-cron');
const { fetchMultipleKanoonQueriesParallel } = require('./kanoonScraper');

// Schedule the PARALLEL comprehensive eLibrary scraper to run every 6 hours
cron.schedule('0 */6 * * *', () => {
  console.log('🚀 Running scheduled PARALLEL eLibrary scraper...');
  console.log('📊 Using parallel processing for maximum speed');
  // Scrape multiple queries with parallel detection (scrapes ALL available pages for each query)
  fetchMultipleKanoonQueriesParallel([
    'contract act',
    'ipc section',
    'constitution article',
    'civil procedure code',
    'criminal procedure code',
    'evidence act',
    'transfer of property act'
  ]); // null = auto-detect ALL available pages
});
