const puppeteer = require('puppeteer');
const ELibraryDoc = require('../../models/ELibraryDoc');

/**
 * Detects the total number of pages available for a search query
 * @param {string} searchUrl - The Indian Kanoon search URL
 * @returns {number} - Total number of pages available
 */
async function detectTotalPages(searchUrl) {
  let browser;
  try {
    console.log('Detecting total pages available...');
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
    });
    
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
    
    await page.goto(searchUrl, { waitUntil: 'networkidle2' });
    
    // Wait for results to load
    await page.waitForSelector('.result, .search_result, .doc_result', { timeout: 15000 });
    
    // Check for pagination information
    const pageInfo = await page.evaluate(() => {
      // Look for pagination text that shows total results
      const bodyText = document.body.textContent;
      
      // Common patterns for total results
      const patterns = [
        /(\d+)\s+results?/i,
        /showing\s+\d+\s+to\s+\d+\s+of\s+(\d+)/i,
        /page\s+\d+\s+of\s+(\d+)/i,
        /total\s+(\d+)\s+results/i
      ];
      
      for (const pattern of patterns) {
        const match = bodyText.match(pattern);
        if (match) {
          const totalResults = parseInt(match[1]);
          // Assuming 10 results per page
          return Math.ceil(totalResults / 10);
        }
      }
      
      // Look for pagination links to find the highest page number
      const paginationLinks = Array.from(document.querySelectorAll('a[href*="page="], a[href*="p="]'));
      let maxPage = 1;
      
      paginationLinks.forEach(link => {
        const href = link.getAttribute('href');
        const pageMatch = href.match(/[?&](?:page|p)=(\d+)/);
        if (pageMatch) {
          const pageNum = parseInt(pageMatch[1]);
          if (pageNum > maxPage) maxPage = pageNum;
        }
      });
      
      // Also check for "Next" links and try to find the last page
      const nextLinks = Array.from(document.querySelectorAll('a')).filter(el => 
        el.textContent.includes('Next') || el.textContent.includes('Last') || el.textContent.includes('>>')
      );
      
      if (nextLinks.length > 0) {
        // If we have next links, there are likely more pages
        return Math.max(maxPage, 10); // Assume at least 10 pages if we see next links
      }
      
      return maxPage;
    });
    
    console.log(`Detected ${pageInfo} total pages available`);
    return pageInfo;
    
  } catch (err) {
    console.error('Error detecting pages:', err.message);
    return 50; // Default fallback
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Fetches and saves legal documents from Indian Kanoon search results using Puppeteer.
 * Automatically detects and scrapes ALL available pages.
 * @param {string} searchUrl - The Indian Kanoon search URL.
 * @param {number} maxPages - Maximum number of pages to scrape (default: auto-detect).
 */
async function fetchKanoonDocs(searchUrl, maxPages = null) {
  let browser;
  try {
    // If maxPages is not specified, detect the total available pages
    if (maxPages === null) {
      maxPages = await detectTotalPages(searchUrl);
      console.log(`Will scrape ALL ${maxPages} available pages`);
    }
    
    console.log('Starting Puppeteer browser...');
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
    });
    
    const page = await browser.newPage();
    
    // Set user agent to avoid detection
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
    
    console.log(`Navigating to: ${searchUrl}`);
    await page.goto(searchUrl, { waitUntil: 'networkidle2' });
    
    let currentPage = 1;
    let totalDocsSaved = 0;
    let consecutiveEmptyPages = 0;
    
    while (currentPage <= maxPages) {
      console.log(`Scraping page ${currentPage}/${maxPages}...`);
      
      // Wait for results to load with multiple selectors
      try {
        await page.waitForSelector('.result, .search_result, .doc_result', { timeout: 15000 });
      } catch (error) {
        console.log('No results found on this page, trying alternative selectors...');
        await page.waitForTimeout(3000);
      }
      
      // Extract data from current page with enhanced selectors
      const pageDocs = await page.evaluate(() => {
        const docs = [];
        
        // Try multiple selectors for results
        const selectors = ['.result', '.search_result', '.doc_result', '[class*="result"]'];
        let results = [];
        
        for (const selector of selectors) {
          results = document.querySelectorAll(selector);
          if (results.length > 0) break;
        }
        
        console.log(`Found ${results.length} results using selector`);
        
        results.forEach((result) => {
          // Try multiple selectors for title and link
          const titleSelectors = ['.result_title a', '.title a', 'h3 a', 'a[href*="/doc/"]'];
          let titleElement = null;
          let title = '';
          let link = '';
          
          for (const selector of titleSelectors) {
            titleElement = result.querySelector(selector);
            if (titleElement) {
              title = titleElement.textContent.trim();
              link = titleElement.getAttribute('href');
              if (link && !link.startsWith('http')) {
                link = 'https://indiankanoon.org' + link;
              }
              break;
            }
          }
          
          // Try multiple selectors for citation
          const citationSelectors = ['.result_subtitle', '.citation', '.doc_citation'];
          let citation = '';
          for (const selector of citationSelectors) {
            const citationElement = result.querySelector(selector);
            if (citationElement) {
              citation = citationElement.textContent.trim();
              break;
            }
          }
          
          // Try multiple selectors for summary
          const summarySelectors = [
            '.snippet',
            '.summary',
            '.doc_summary',
            '.result_snippet',
            '.search-snippet',
            '.result .desc',
            '.result .text',
            'p',
            'div'
          ];
          let summary = '';
          for (const selector of summarySelectors) {
            const summaryElement = result.querySelector(selector);
            if (summaryElement) {
              summary = summaryElement.textContent.trim();
              if (summary.length > 0) break;
            }
          }
          // As a last resort, try to get the first paragraph or text node
          if (!summary) {
            const firstP = result.querySelector('p');
            if (firstP) summary = firstP.textContent.trim();
            else if (result.textContent) summary = result.textContent.trim().slice(0, 300);
          }
          
          // Try multiple selectors for date
          const dateSelectors = ['.result_date', '.doc_date', '.date'];
          let date = null;
          for (const selector of dateSelectors) {
            const dateElement = result.querySelector(selector);
            if (dateElement) {
              const dateText = dateElement.textContent.trim();
              date = new Date(dateText);
              break;
            }
          }
          
          if (title && link) {
            docs.push({ title, citation, link, summary, date });
          }
        });
        
        return docs;
      });
      
      // Save documents to MongoDB
      for (const doc of pageDocs) {
        // Check if the document already exists by link
        const exists = await ELibraryDoc.exists({ link: doc.link });
        if (!exists) {
          await ELibraryDoc.create(doc);
          totalDocsSaved++;
          console.log(`Inserted new document: ${doc.link}`);
        } else {
          // Optionally, you can log skipped links
          // console.log(`Skipped existing document: ${doc.link}`);
        }
      }
      if (pageDocs.length > 0) {
        console.log(`Processed ${pageDocs.length} documents from page ${currentPage}/${maxPages}`);
        consecutiveEmptyPages = 0;
      } else {
        consecutiveEmptyPages++;
        console.log(`No documents found on page ${currentPage}/${maxPages}`);
        
        // If we get 3 consecutive empty pages, try to find pagination differently
        if (consecutiveEmptyPages >= 3) {
          console.log('Too many consecutive empty pages, checking if we reached the end...');
          break;
        }
      }
      
      // Enhanced pagination detection
      const nextPageInfo = await page.evaluate((currentPage) => {
        // Try multiple pagination selectors
        const paginationSelectors = [
          `a[href*="page=${currentPage + 1}"]`,
          `a[href*="p=${currentPage + 1}"]`,
          `a[href*="start=${currentPage * 10}"]`,
          '.next',
          '.pagination a:last-child',
          '[class*="next"]'
        ];
        
        for (const selector of paginationSelectors) {
          const nextLink = document.querySelector(selector);
          if (nextLink) {
            return {
              exists: true,
              selector: selector,
              href: nextLink.getAttribute('href')
            };
          }
        }
        
        // Check if there are more results mentioned
        const resultText = document.body.textContent;
        if (resultText.includes('Next') || resultText.includes('next') || resultText.includes('More')) {
          return { exists: true, selector: 'text_based', href: null };
        }
        
        return { exists: false };
      }, currentPage);
      
      if (!nextPageInfo.exists) {
        console.log('No more pages found. Reached the end of available pages.');
        break;
      }
      
      // Navigate to next page with multiple strategies
      try {
        if (nextPageInfo.selector === 'text_based') {
          // Try clicking on "Next" or "More" text
          await page.evaluate(() => {
            const nextTexts = ['Next', 'next', 'More', 'more', '>>', '>'];
            for (const text of nextTexts) {
              const elements = Array.from(document.querySelectorAll('a')).filter(el => 
                el.textContent.includes(text)
              );
              if (elements.length > 0) {
                elements[0].click();
                return true;
              }
            }
            return false;
          });
        } else {
          // Click on the next page link
          await page.click(nextPageInfo.selector);
        }
        
        await page.waitForSelector('.result, .search_result, .doc_result', { timeout: 15000 });
        currentPage++;
        
        // Add delay to be respectful to the server
        await page.waitForTimeout(3000);
      } catch (error) {
        console.log('Could not navigate to next page. Trying alternative navigation...');
        
        // Try alternative navigation methods
        try {
          // Try scrolling and looking for more content
          await page.evaluate(() => {
            window.scrollTo(0, document.body.scrollHeight);
          });
          await page.waitForTimeout(2000);
          
          // Check if new content loaded
          const newContent = await page.evaluate(() => {
            return document.querySelectorAll('.result, .search_result, .doc_result').length;
          });
          
          if (newContent > 0) {
            console.log('Found new content after scrolling, continuing...');
            continue;
          }
        } catch (scrollError) {
          console.log('Alternative navigation failed. Reached the end of available pages.');
          break;
        }
        
        break;
      }
    }
    
    console.log(`Scraping complete! Total documents saved/updated: ${totalDocsSaved}`);
    console.log(`Successfully scraped ${currentPage - 1} out of ${maxPages} available pages`);
    return totalDocsSaved;
    
  } catch (err) {
    console.error('Error fetching Kanoon docs:', err.message);
    return 0;
  } finally {
    if (browser) {
      await browser.close();
      console.log('Browser closed.');
    }
  }
}

/**
 * PARALLEL PROCESSING: Detects pages for next query while scraping current one
 * This makes the entire process much faster by overlapping detection and scraping
 * @param {Array} searchQueries - Array of search terms
 * @param {number} maxPagesPerQuery - Maximum pages per search query (null = auto-detect)
 */
async function fetchMultipleKanoonQueriesParallel(searchQueries = [], maxPagesPerQuery = null) {
  const baseUrl = 'https://indiankanoon.org/search/?formInput=';
  let totalDocsSaved = 0;
  
  // Default search queries if none provided
  const defaultQueries = [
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
  ];
  
  const queries = searchQueries.length > 0 ? searchQueries : defaultQueries;
  
  console.log(`Starting PARALLEL comprehensive scraping with ${queries.length} search queries...`);
  console.log(`Will detect pages for next query while scraping current one for maximum speed`);
  
  // Pre-detect pages for the first query
  const firstQuery = queries[0];
  const firstUrl = baseUrl + encodeURIComponent(firstQuery);
  console.log(`\n=== Pre-detecting pages for first query: "${firstQuery}" ===`);
  const firstQueryPages = await detectTotalPages(firstUrl);
  
  // Start scraping the first query
  console.log(`\n=== Starting to scrape Query 1: "${firstQuery}" (${firstQueryPages} pages) ===`);
  const scrapePromise1 = fetchKanoonDocs(firstUrl, firstQueryPages);
  
  // While first query is scraping, detect pages for second query
  let detectionPromise = null;
  if (queries.length > 1) {
    const secondQuery = queries[1];
    const secondUrl = baseUrl + encodeURIComponent(secondQuery);
    console.log(`\n=== Detecting pages for Query 2: "${secondQuery}" (while Query 1 is scraping) ===`);
    detectionPromise = detectTotalPages(secondUrl);
  }
  
  // Wait for first query to complete
  const docsSaved1 = await scrapePromise1;
  totalDocsSaved += docsSaved1;
  
  // Process remaining queries with parallel detection
  for (let i = 1; i < queries.length; i++) {
    const query = queries[i];
    const searchUrl = baseUrl + encodeURIComponent(query);
    
    // Get the detected pages (either from previous detection or detect now)
    let detectedPages;
    if (i === 1 && detectionPromise) {
      // Use the pre-detected pages for second query
      detectedPages = await detectionPromise;
    } else {
      // Detect pages for current query
      console.log(`\n=== Detecting pages for Query ${i + 1}: "${query}" ===`);
      detectedPages = await detectTotalPages(searchUrl);
    }
    
    // Start scraping current query
    console.log(`\n=== Scraping Query ${i + 1}/${queries.length}: "${query}" (${detectedPages} pages) ===`);
    const scrapePromise = fetchKanoonDocs(searchUrl, detectedPages);
    
    // While current query is scraping, detect pages for next query (if any)
    let nextDetectionPromise = null;
    if (i + 1 < queries.length) {
      const nextQuery = queries[i + 1];
      const nextUrl = baseUrl + encodeURIComponent(nextQuery);
      console.log(`\n=== Detecting pages for Query ${i + 2}: "${nextQuery}" (while Query ${i + 1} is scraping) ===`);
      nextDetectionPromise = detectTotalPages(nextUrl);
    }
    
    // Wait for current query to complete
    const docsSaved = await scrapePromise;
    totalDocsSaved += docsSaved;
    
    // Store the next detection promise for the next iteration
    detectionPromise = nextDetectionPromise;
    
    // Add delay between queries to be respectful
    if (i < queries.length - 1) {
      console.log('Waiting 5 seconds before next query...');
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
  
  console.log(`\n=== PARALLEL SCRAPING COMPLETE ===`);
  console.log(`Total documents saved across all queries: ${totalDocsSaved}`);
  return totalDocsSaved;
}

/**
 * Scrapes multiple search queries to get comprehensive data
 * Automatically detects and scrapes ALL available pages for each query
 * @param {Array} searchQueries - Array of search terms
 * @param {number} maxPagesPerQuery - Maximum pages per search query (null = auto-detect)
 */
async function fetchMultipleKanoonQueries(searchQueries = [], maxPagesPerQuery = null) {
  const baseUrl = 'https://indiankanoon.org/search/?formInput=';
  let totalDocsSaved = 0;
  
  // Default search queries if none provided
  const defaultQueries = [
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
  ];
  
  const queries = searchQueries.length > 0 ? searchQueries : defaultQueries;
  
  console.log(`Starting comprehensive scraping with ${queries.length} search queries...`);
  console.log(`Will auto-detect and scrape ALL available pages for each query`);
  
  for (let i = 0; i < queries.length; i++) {
    const query = queries[i];
    const searchUrl = baseUrl + encodeURIComponent(query);
    
    console.log(`\n=== Scraping Query ${i + 1}/${queries.length}: "${query}" ===`);
    const docsSaved = await fetchKanoonDocs(searchUrl, maxPagesPerQuery);
    totalDocsSaved += docsSaved;
    
    // Add delay between queries to be respectful
    if (i < queries.length - 1) {
      console.log('Waiting 10 seconds before next query...');
      await new Promise(resolve => setTimeout(resolve, 10000));
    }
  }
  
  console.log(`\n=== COMPREHENSIVE SCRAPING COMPLETE ===`);
  console.log(`Total documents saved across all queries: ${totalDocsSaved}`);
  return totalDocsSaved;
}

module.exports = { 
  fetchKanoonDocs, 
  fetchMultipleKanoonQueries, 
  fetchMultipleKanoonQueriesParallel,
  detectTotalPages 
};
