import { Router, Request, Response } from 'express';
import { prisma } from '../index.js';
import { io } from '../index.js';

const router = Router();

// Get user's notifications
router.get('/:userId', async (req: Request, res: Response) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.params.userId as string },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
router.patch('/:id/read', async (req: Request, res: Response) => {
  try {
    const notification = await prisma.notification.update({
      where: { id: req.params.id as string },
      data: { read: true }
    });
    res.json(notification);
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark as read' });
  }
});

// Mark all as read for user
router.patch('/read-all/:userId', async (req: Request, res: Response) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.params.userId as string, read: false },
      data: { read: true }
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark all as read' });
  }
});

export default router;
