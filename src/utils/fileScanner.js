'use strict';
const axios = require('axios');

async function scanFile(attachmentUrl, keyword) {
  const response = await axios.get(attachmentUrl, { responseType: 'text', timeout: 15000 });
  const lines    = response.data.split('\n');
  const kwLower  = keyword.toLowerCase();
  const results  = [];

  lines.forEach((line, i) => {
    if (line.toLowerCase().includes(kwLower)) {
      const ctxStart = Math.max(0, i - 2);
      const ctxEnd   = Math.min(lines.length, i + 3);
      results.push({
        lineNumber: i + 1,
        line:       line.trim(),
        context:    lines.slice(ctxStart, ctxEnd).map((l, j) => ({
          n: ctxStart + j + 1,
          l: l
        }))
      });
    }
  });

  return { results, totalLines: lines.length };
}

module.exports = { scanFile };
