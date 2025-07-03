const axios = require('axios');
const cheerio = require('cheerio');
const mongoose = require('mongoose');
const CauseList = require('../../models/CauseList');

// Replace with your MongoDB connection string
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/advocateus';

async function fetchCauselist(courtUrl) {
  try {
    const response = await axios.get(courtUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AdvocateUsBot/1.0)'
      }
    });
    const html = response.data;
    const $ = cheerio.load(html);

    const cases = [];
    $('table.causelist tr').each((i, row) => {
      const cells = $(row).find('td');
      if (cells.length >= 3) {
        const caseNumber = $(cells[0]).text().trim();
        const partyName = $(cells[1]).text().trim();
        const hearingDate = $(cells[2]).text().trim();
        cases.push({ caseNumber, partyName, hearingDate });
      }
    });

    if (cases.length > 0) {
      await CauseList.insertMany(cases);
      console.log(`Saved ${cases.length} cases to MongoDB.`);
    } else {
      console.log('No cases found to save.');
    }
    return cases;
  } catch (err) {
    console.error('Error scraping causelist:', err.message);
    return [];
  }
}

// For direct testing: node ecourtsScraper.js <causelist_url>
if (require.main === module) {
  const url = process.argv[2];
  if (!url) {
    console.error('Usage: node ecourtsScraper.js <causelist_url>');
    process.exit(1);
  }
  mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(async () => {
      console.log('Connected to MongoDB.');
      const cases = await fetchCauselist(url);
      console.log('Scraped cases:', cases);
      mongoose.disconnect();
    })
    .catch(err => {
      console.error('MongoDB connection error:', err.message);
    });
}

module.exports = fetchCauselist;
