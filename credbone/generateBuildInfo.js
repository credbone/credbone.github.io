const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const buildInfo = {
  // Fixed locale + 24-hour clock so the output is the same on every OS
  buildDateTime: new Date().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }),
  version: process.env.REACT_APP_VERSION || "Version not available"
};

fs.writeFileSync(
  path.join(__dirname, 'src', 'buildInfo.json'),
  JSON.stringify(buildInfo, null, 2)
);
