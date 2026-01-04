import { Router, Request, Response, NextFunction } from 'express';
import { createError } from '../middleware/errorHandler';

const router = Router();

// In-memory storage for notifications (in production, use a database)
const notifications: any[] = [];

// Send notification
router.post('/', async (req: Request, res, next) => {
  try {
    const {
      type,
      title,
      message,
      recipient,
      questionId,
      paperId,
      reportId,
      createdBy
    } = req.body;

    if (!type || !title || !message || !recipient) {
      throw createError('Missing required fields', 400);
    }

    const notification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      title,
      message,
      recipient,
      questionId,
      paperId,
      reportId,
      timestamp: Date.now(),
      read: false,
      createdBy: createdBy || 'system'
    };

    notifications.push(notification);

    res.status(201).json({
      success: true,
      message: 'Notification sent successfully',
      data: notification
    });
  } catch (error) {
    next(error);
  }
});

// Get notifications for a user
router.get('/:userAddress', async (req: Request, res, next) => {
  try {
    const { userAddress } = req.params;
    const { unreadOnly } = req.query;

    let userNotifications = notifications.filter(n => n.recipient === userAddress);

    if (unreadOnly === 'true') {
      userNotifications = userNotifications.filter(n => !n.read);
    }

    // Sort by timestamp (newest first)
    userNotifications.sort((a, b) => b.timestamp - a.timestamp);

    res.json({
      success: true,
      data: userNotifications
    });
  } catch (error) {
    next(error);
  }
});

// Mark notification as read
router.patch('/:notificationId/read', async (req: Request, res, next) => {
  try {
    const { notificationId } = req.params;
    const { userAddress } = req.body;

    const notification = notifications.find(n => n.id === notificationId);
    if (!notification) {
      throw createError('Notification not found', 404);
    }

    if (userAddress && notification.recipient !== userAddress) {
      throw createError('Unauthorized to mark this notification as read', 403);
    }

    notification.read = true;

    res.json({
      success: true,
      message: 'Notification marked as read',
      data: notification
    });
  } catch (error) {
    next(error);
  }
});

// Mark all notifications as read for a user
router.patch('/:userAddress/read-all', async (req: Request, res, next) => {
  try {
    const { userAddress } = req.params;

    const userNotifications = notifications.filter(n => n.recipient === userAddress);
    userNotifications.forEach(n => n.read = true);

    res.json({
      success: true,
      message: 'All notifications marked as read',
      data: {
        markedCount: userNotifications.length
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get notification statistics for admin
router.get('/stats/overview', async (req, res, next) => {
  try {
    const totalNotifications = notifications.length;
    const unreadNotifications = notifications.filter(n => !n.read).length;
    const notificationsByType = notifications.reduce((acc, n) => {
      acc[n.type] = (acc[n.type] || 0) + 1;
      return acc;
    }, {} as any);

    res.json({
      success: true,
      data: {
        totalNotifications,
        unreadNotifications,
        notificationsByType
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
