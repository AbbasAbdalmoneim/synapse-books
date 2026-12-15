const express = require('express');
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const crypto = require('crypto');
const path = require('path');

const router = express.Router();

const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

// Uploads are open (the sign-up page uploads the avatar before the account
// exists), so limit each IP to 20 uploads per 10 minutes.
const UPLOAD_LIMIT = 20;
const UPLOAD_WINDOW_MS = 10 * 60 * 1000;
const uploadsByIp = new Map();

function uploadRateLimit(req, res, next) {
  const now = Date.now();
  const recent = (uploadsByIp.get(req.ip) || []).filter((t) => now - t < UPLOAD_WINDOW_MS);
  if (recent.length >= UPLOAD_LIMIT) {
    return res.status(429).json({ error: 'Too many uploads. Please try again in a few minutes.' });
  }
  recent.push(now);
  uploadsByIp.set(req.ip, recent);
  if (uploadsByIp.size > 10000) uploadsByIp.clear(); // keep memory bounded
  next();
}

/**
 * Public address of this API, used in the image links saved to the database.
 * Set PUBLIC_API_URL in production so links don't depend on which address the
 * request came through (links saved as "localhost" broke once the site went online).
 */
function publicApiUrl(req) {
  const configured = (process.env.PUBLIC_API_URL || '').trim().replace(/\/$/, '');
  return configured || `${req.protocol}://${req.get('host')}`;
}

/**
 * Validates an image from express-fileupload and stores it in R2.
 * Returns the public URL served by GET /api/uploads/*.
 */
async function saveImageToR2(file, folder, req) {
  if (!ALLOWED_TYPES.includes(file.mimetype)) {
    const err = new Error('Only JPEG, PNG, GIF, and WebP images are allowed');
    err.status = 400;
    throw err;
  }
  if (file.size > MAX_SIZE) {
    const err = new Error('File size must be under 5MB');
    err.status = 400;
    throw err;
  }

  const ext = path.extname(file.name).toLowerCase() || '.jpg';
  const key = `images/${folder}/${crypto.randomUUID()}${ext}`;

  await r2.send(new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: key,
    Body: file.data,
    ContentType: file.mimetype,
  }));

  return `${publicApiUrl(req)}/api/uploads/${key}`;
}

function getContentType(key) {
  const ext = path.extname(key).toLowerCase();
  const map = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp' };
  return map[ext] || 'application/octet-stream';
}

router.post('/upload', uploadRateLimit, async (req, res, next) => {
  try {
    const file = req.files?.image;
    if (!file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }
    const url = await saveImageToR2(file, 'avatars', req);
    res.json({ url });
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message });
    next(err);
  }
});

router.get('/uploads/*', async (req, res, next) => {
  try {
    const key = req.params[0];
    if (!key) {
      return res.status(400).json({ error: 'Missing file key' });
    }

    const command = new GetObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
    });

    const response = await r2.send(command);

    res.setHeader('Content-Type', response.ContentType || getContentType(key));
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    response.Body.pipe(res);
  } catch (err) {
    if (err.name === 'NoSuchKey') {
      return res.status(404).json({ error: 'File not found' });
    }
    next(err);
  }
});

module.exports = router;
module.exports.saveImageToR2 = saveImageToR2;
module.exports.publicApiUrl = publicApiUrl;
