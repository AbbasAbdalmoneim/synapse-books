const express = require('express');
const { authenticate } = require('../middleware/authenticate');
const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  markAllAsSeen,
} = require('../lib/notifications');

const router = express.Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    const { unread, limit = 50, offset = 0 } = req.query;
    const notifications = await getNotifications(req.user.id, {
      unreadOnly: unread === 'true',
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
    res.json({ notifications });
  } catch (err) {
    next(err);
  }
});

router.get('/unread-count', authenticate, async (req, res, next) => {
  try {
    const count = await getUnreadCount(req.user.id);
    res.json({ count });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/read', authenticate, async (req, res, next) => {
  try {
    await markAsRead(req.params.id, req.user.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.patch('/read-all', authenticate, async (req, res, next) => {
  try {
    await markAllAsRead(req.user.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.patch('/seen-all', authenticate, async (req, res, next) => {
  try {
    await markAllAsSeen(req.user.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
