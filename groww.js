const axios = require('axios');
const crypto = require('crypto');
const totp = require('totp-generator');
const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG_FILE = path.join(process.env.HOME, '.openclaw', 'groww-config.json');
let config = {};

try {
  if (fs.existsSync(CONFIG_FILE)) {
    config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
  }
} catch (e) {
  console.error('Error reading config:', e.message);
}

const API_KEY = process.env.GROWW_API_KEY || config.apiKey;
const API_SECRET = process.env.GROWW_API_SECRET || config.apiSecret;
const TOTP_SECRET = process.env.GROWW_TOTP_SECRET || config.totpSecret;

const BASE_URL = 'https://groww.in/v1/api'; // Verify base URL from docs, using placeholder based on context

if (!API_KEY) {
  console.error('Error: GROWW_API_KEY is missing. Set it in env or ~/.openclaw/groww-config.json');
  process.exit(1);
}

// Helper: Generate Checksum (HMAC SHA256)
function generateChecksum(secret, timestamp) {
  const data = secret + timestamp;
  return crypto.createHash('sha256').update(data).digest('hex');
}

// Helper: Get Access Token
async function getAccessToken() {
  try {
    // 2nd Approach: API Key + Secret + Checksum
    if (API_SECRET) {
      const timestamp = Math.floor(Date.now() / 1000);
      const checksum = generateChecksum(API_SECRET, timestamp);
      
      const response = await axios.post('https://groww.in/v1/api/auth/v1/login/api_key', {
        key_type: 'approval',
        checksum: checksum,
        timestamp: timestamp
      }, {
        headers: {
          'Authorization': API_KEY,
          'Content-Type': 'application/json'
        }
      });
      return response.data.token;
    }
    
    // 3rd Approach: TOTP
    if (TOTP_SECRET) {
       const token = totp(TOTP_SECRET);
       const response = await axios.post('https://groww.in/v1/api/auth/v1/login/totp', {
         key_type: 'totp',
         totp: token
       }, {
         headers: {
           'Authorization': API_KEY,
           'Content-Type': 'application/json'
         }
       });
       return response.data.token;
    }

    throw new Error('No valid authentication method found (need API_SECRET or TOTP_SECRET)');
  } catch (error) {
    console.error('Authentication Failed:', error.response ? error.response.data : error.message);
    process.exit(1);
  }
}

// API Client Wrapper
async function apiClient() {
  const token = await getAccessToken();
  return axios.create({
    baseURL: BASE_URL,
    headers: {
      'Authorization': `Bearer ${token}`,
      'X-API-VERSION': '1.0'
    }
  });
}

// Commands
async function getHoldings() {
  const client = await apiClient();
  try {
    const res = await client.get('/stocks_data/v1/holdings/v1'); // Endpoint guess based on standard naming, will need validation
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.error('Error fetching holdings:', err.message);
  }
}

async function getPositions() {
  const client = await apiClient();
  try {
    const res = await client.get('/stocks_data/v1/positions/v1'); 
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.error('Error fetching positions:', err.message);
  }
}

async function getBalance() {
  const client = await apiClient();
  try {
    const res = await client.get('/user/v1/balance'); 
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.error('Error fetching balance:', err.message);
  }
}

// Main CLI logic
const args = process.argv.slice(2);
const command = args[0];

if (!command) {
  console.log('Usage: node groww.js <holdings|positions|balance>');
  process.exit(0);
}

switch (command) {
  case 'holdings': getHoldings(); break;
  case 'positions': getPositions(); break;
  case 'balance': getBalance(); break;
  default: console.log('Unknown command');
}
