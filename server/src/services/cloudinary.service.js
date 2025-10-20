// server/src/services/cloudinary.service.js
import { v2 as cloudinary } from 'cloudinary';
import { config as loadEnv } from 'dotenv';
loadEnv(); // ensure env loaded when run directly

// cloudinary config via CLOUDINARY_URL or env vars
// CLOUDINARY_URL already in your .env (cloudinary://API_KEY:API_SECRET@cloud_name)
if (process.env.CLOUDINARY_URL) {
  cloudinary.config({ secure: true });
} else {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
}

/**
 * Upload buffer to Cloudinary using upload_stream.
 * returns Promise that resolves to upload result (url, public_id, format, etc)
 */
export function uploadBufferToCloudinary(buffer, options = {}) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    // stream the buffer
    stream.end(buffer);
  });
}
