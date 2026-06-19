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

function getContentType(key) {
  const ext = path.extname(key).toLowerCase();
  const map = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp' };
  return map[ext] || 'application/octet-stream';
}

router.post('/upload', async (req, res, next) => {
  try {
    const file = req.files?.image;
    if (!file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return res.status(400).json({ error: 'Only JPEG, PNG, GIF, and WebP images are allowed' });
    }

    if (file.size > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'File size must be under 5MB' });
    }

    const ext = path.extname(file.name).toLowerCase() || '.jpg';
    const key = `images/avatars/${crypto.randomUUID()}${ext}`;

    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      Body: file.data,
      ContentType: file.mimetype,
    });

    await r2.send(command);

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    res.json({ url: `${baseUrl}/api/uploads/${key}` });
  } catch (err) {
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
