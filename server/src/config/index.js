import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const getEnv = (name, fallback) => {
  const val = process.env[name];
  if (!val || val === '') return fallback;
  return val;
};

export const config = {
  port: Number(getEnv('PORT', 4000)),
  mongoUri: getEnv('MONGO_URI', 'mongodb://localhost:27017/telemed'),
  jwtSecret: getEnv('JWT_SECRET', 'change_this_secret'),
  jwtExpiresIn: getEnv('JWT_EXPIRES_IN', '7d'),
  sendgrid: {
    host: getEnv('SENDGRID_SMTP_HOST', 'smtp.sendgrid.net'),
    port: Number(getEnv('SENDGRID_SMTP_PORT', 587)),
    user: getEnv('SENDGRID_USERNAME', ''),
    pass: getEnv('SENDGRID_API_KEY', '')
  },
  fromEmail: getEnv('FROM_EMAIL', 'no-reply@telemed.local'),
  appBaseUrl: getEnv('APP_BASE_URL', 'http://localhost:5173'),
  cloudinaryUrl: getEnv('CLOUDINARY_URL', ''),
  upstashRedisUrl: getEnv('UPSTASH_REDIS_URL', ''),
  bullPrefix: getEnv('BULLMQ_PREFIX', 'telemed'),
  nodeEnv: getEnv('NODE_ENV', 'development')
};
