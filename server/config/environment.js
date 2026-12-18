const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const requiredEnvVars = [
  { name: 'NODE_ENV', default: 'development' },
  { name: 'PORT', default: 5000 },
  { name: 'MONGODB_URI' },
  { name: 'SESSION_SECRET' },
  { name: 'GEMINI_API_KEY' },
  { name: 'CLIENT_URL', default: 'http://localhost:5173' },
  { name: 'UPLOAD_DIR', default: path.resolve(__dirname, '..', 'uploads') },
  { name: 'MAX_FILE_SIZE', default: 26214400 },
];

const optionalEnvVars = [
  'STUN_URL',
  'GEMINI_MODEL',
  'TURN_URL',
  'TURN_USERNAME',
  'TURN_CREDENTIAL',
  'COOKIE_SAME_SITE',
];

function parseAllowedOrigins(rawClientUrl) {
  return String(rawClientUrl || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

const validateEnv = () => {
  const config = {};
  const missing = [];

  for (const envVar of requiredEnvVars) {
    const value = process.env[envVar.name] || envVar.default;
    if (value === undefined) {
      missing.push(envVar.name);
    } else {
      config[envVar.name] = value;
    }
  }

  if (missing.length > 0) {
    console.error(`[CRITICAL ERROR] Missing required environment variable: ${missing[0]}`);
    process.exit(1);
  }

  for (const envVar of optionalEnvVars) {
    if (!process.env[envVar] && !['TURN_USERNAME', 'TURN_CREDENTIAL', 'COOKIE_SAME_SITE'].includes(envVar)) {
      console.warn(`[WARNING] Optional environment variable ${envVar} is missing.`);
    }
    config[envVar] = process.env[envVar];
  }

  config.ALLOWED_ORIGINS = parseAllowedOrigins(config.CLIENT_URL);

  return config;
};

module.exports = validateEnv();
