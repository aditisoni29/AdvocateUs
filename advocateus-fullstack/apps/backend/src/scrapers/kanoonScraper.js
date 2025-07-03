const axios = require('axios');
const cheerio = require('cheerio');
const ELibraryDoc = require('../../models/ELibraryDoc');

/**
 * Fetches and saves legal documents from Indian Kanoon search results.
 * @param {string} searchUrl - The Indian Kanoon search URL.
 */
async function fetchKanoonDocs(searchUrl) {
  try {
    const { data } = await axios.get(searchUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (AdvocateUsBot)' }
    });
    const $ = cheerio.load(data);
    const docs = [];
    // Each result is in a .result_title (title & link), .result_subtitle (citation), .snippet (summary)
    $('.result').each((i, el) => {
      const title = $(el).find('.result_title').text().trim();
      const link = 'https://indiankanoon.org' + $(el).find('.result_title a').attr('href');
      const citation = $(el).find('.result_subtitle').text().trim();
      const summary = $(el).find('.snippet').text().trim();
      // Date is sometimes in .result_date or in subtitle, but not always present
      let date = null;
      const dateText = $(el).find('.result_date').text().trim();
      if (dateText) {
        date = new Date(dateText);
      }
      docs.push({ title, citation, link, summary, date });
    });
    if (docs.length > 0) {
      // Upsert to avoid duplicates
      for (const doc of docs) {
        await ELibraryDoc.updateOne(
          { link: doc.link },
          { $set: doc },
          { upsert: true }
        );
      }
      console.log(`Saved/updated ${docs.length} eLibrary docs.`);
    } else {
      console.log('No documents found to save.');
    }
  } catch (err) {
    console.error('Error fetching Kanoon docs:', err.message);
  }
}

module.exports = fetchKanoonDocs;
