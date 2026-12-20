'use strict';
const axios = require('axios');

async function getLatestTikTokVideo(username) {
  try {
    const res = await axios.get(`https://www.tiktok.com/@${username}`, {
      timeout: 15000,
      headers: {
        'User-Agent':      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });

    const matches = res.data.match(/https:\/\/www\.tiktok\.com\/@[^/]+\/video\/\d+/g);
    if (matches && matches.length > 0) {

      const unique = [...new Set(matches)];
      return unique[0];
    }
    return null;
  } catch (e) {

    const msg = e.message || '';
    if (!msg.includes('timeout') && !msg.includes('ECONNRESET') && !msg.includes('ETIMEDOUT') && !msg.includes('ENOTFOUND')) {
      console.error('[TikTok] Poll error:', msg);
    }
    return null;
  }
}

module.exports = { getLatestTikTokVideo };
