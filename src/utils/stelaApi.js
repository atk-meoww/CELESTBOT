'use strict';
const axios = require('axios');

async function executeConsoleCommand(command) {
  const url = `${process.env.PANEL_URL}/api/client/servers/${process.env.PANEL_SERVER_ID}/command`;
  try {
    await axios.post(url, { command }, {
      headers: {
        'Authorization': `Bearer ${process.env.PANEL_API_KEY}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      timeout: 7000
    });
    return { success: true };
  } catch (err) {
    return { success: false, error: err.response?.data?.errors?.[0]?.detail || err.message };
  }
}

module.exports = {
  executeConsoleCommand
};
