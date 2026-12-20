'use strict';
const axios   = require('axios');
const cheerio = require('cheerio');

async function getMcTier(ign) {
  const headers = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' };

  try {
    const res = await axios.get(`https://mctiers.com/api/v2/profile/by-name/${encodeURIComponent(ign)}`, { timeout: 8000, headers });
    const data = res.data;
    
    if (data && data.rankings && Object.keys(data.rankings).length > 0) {
      const rankings = [];
      for (const [mode, info] of Object.entries(data.rankings)) {
        if (!info.retired) rankings.push(`Tier ${info.tier} (${mode})`);
      }
      
      let tierStr = rankings.join('\n');
      if (!tierStr) tierStr = 'Chưa có xếp hạng nào hoặc đã nghỉ hưu (Retired)';

      return { source: 'MCTiers (v2 API)', tier: tierStr, ign: data.name || ign };
    }
  } catch (err) {
    console.error(`[MCTiers Scraper] Lỗi khi tra cứu ${ign}:`, err.message);
  }

  return null;
}

module.exports = { getMcTier };
