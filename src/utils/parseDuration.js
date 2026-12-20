/**
 * Parses a duration string into milliseconds.
 * Supported formats: s (seconds), m (minutes), h (hours), d (days), w (weeks)
 * Example: "10s", "5m", "2h", "1d", "1w"
 * @param {string} input - The duration string to parse.
 * @returns {number} The duration in milliseconds.
 * @throws {Error} If the input string is invalid.
 */
function parseDuration(input) {
  if (typeof input !== 'string') {
    throw new Error('Input must be a string');
  }

  const match = input.match(/^(\d+)(s|m|h|d|w)$/i);
  if (!match) {
    throw new Error('Invalid duration format. Use format like 10s, 5m, 2h, 1d, 1w.');
  }

  const value = parseInt(match[1]);
  const unit = match[2].toLowerCase();

  switch (unit) {
    case 's': return value * 1000;
    case 'm': return value * 60 * 1000;
    case 'h': return value * 60 * 60 * 1000;
    case 'd': return value * 24 * 60 * 60 * 1000;
    case 'w': return value * 7 * 24 * 60 * 60 * 1000;
    default: throw new Error('Unsupported time unit');
  }
}

module.exports = { parseDuration };