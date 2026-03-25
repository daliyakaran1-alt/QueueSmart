import { Router, Request, Response } from 'express';
import { prisma } from '../index.js';
import { io } from '../index.js';
import { sendWhatsAppNotification } from '../services/whatsapp.js';
import { sendEmailNotification } from '../services/email.js';

const router = Router();

// Get current queue for a business
router.get('/:businessId', async (req: Request, res: Response) => {
  try {
    const entries = await prisma.queueEntry.findMany({
      where: { businessId: req.params.businessId as string, status: { in: ['WAITING', 'SERVING'] } },
      include: { booking: { include: { user: { select: { name: true, phone: true } }, service: true } } },
      orderBy: { position: 'asc' }
    });
    const currentlyServing = entries.find(e => e.status === 'SERVING');
    const waiting = entries.filter(e => e.status === 'WAITING');
    res.json({ currentlyServing, waiting, total: entries.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch queue' });
  }
});

// Call next person in queue
router.post('/call-next/:businessId', async (req: Request, res: Response) => {
  try {
    const businessId = req.params.businessId as string;
    // Mark current serving as served
    const currentServing = await prisma.queueEntry.findMany({
      where: { businessId, status: 'SERVING' },
      include: { booking: true }
    });
    
    for (const entry of currentServing) {
      await prisma.queueEntry.update({ where: { id: entry.id }, data: { status: 'SERVED' } });
      await prisma.booking.update({ where: { id: entry.bookingId }, data: { status: 'PAST' } });
      // Notify user that their booking is now PAST
      io.to(`user_${entry.booking.userId}`).emit('booking_update', { type: 'status_change', bookingId: entry.bookingId, status: 'PAST' });
    }

    // Get next waiting
    const next = await prisma.queueEntry.findFirst({
      where: { businessId, status: 'WAITING' },
      orderBy: { position: 'asc' },
      include: { booking: { include: { user: { select: { name: true, email: true } }, service: true } } }
    });
    if (next) {
      await prisma.queueEntry.update({ where: { id: next.id }, data: { status: 'SERVING' } });
      await prisma.booking.update({ where: { id: next.bookingId }, data: { status: 'ACTIVE' } });
      io.to(`queue_${businessId}`).emit('queue_update', { type: 'call_next', serving: next });
      
      // Notify user their booking is now ACTIVE
      io.to(`user_${next.booking.userId}`).emit('booking_update', { type: 'status_change', bookingId: next.bookingId, status: 'ACTIVE' });

      // Notify the person called
      const notification = await prisma.notification.create({
        data: {
          userId: next.booking.userId,
          title: "It's your turn!",
          message: `Please proceed to the counter for your ${next.booking.service.name}.`,
          type: 'YOUR_TURN'
        }
      });
      io.to(`user_${next.booking.userId}`).emit('notification', notification);

      // Send WhatsApp
      const userToNotify = await prisma.user.findUnique({ where: { id: next.booking.userId }, select: { phone: true, name: true, email: true } });
      if (userToNotify?.phone) {
        await sendWhatsAppNotification(userToNotify.phone, `Hi ${userToNotify.name},\n${notification.title}\n${notification.message}`);
      }

      // Send Email — "It's your turn!"
      if (userToNotify?.email) {
        await sendEmailNotification(
          userToNotify.email,
          `🔔 It's Your Turn! — ${next.booking.service.name}`,
          `<div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:24px;">
            <h2 style="color:#4A7C59;">It's Your Turn! 🎉</h2>
            <p>Hi ${userToNotify.name}, please proceed to the counter now for your <strong>${next.booking.service.name}</strong> appointment.</p>
            <p style="color:#999;font-size:12px;">This is an automated notification from QueueSmart.</p>
          </div>`
        );
      }

      // Notify the person who is now next in line
      const almostNext = await prisma.queueEntry.findFirst({
        where: { businessId, status: 'WAITING' },
        orderBy: { position: 'asc' },
        include: { booking: { include: { service: true } } }
      });
      if (almostNext) {
        const note2 = await prisma.notification.create({
          data: {
            userId: almostNext.booking.userId,
            title: "You're next in queue!",
            message: `There is only 1 person ahead of you for ${almostNext.booking.service.name}. Get ready!`,
            type: 'REMINDER'
          }
        });
        io.to(`user_${almostNext.booking.userId}`).emit('notification', note2);

        const almostUser = await prisma.user.findUnique({ where: { id: almostNext.booking.userId }, select: { phone: true, name: true, email: true } });
        if (almostUser?.phone) {
          await sendWhatsAppNotification(almostUser.phone, `Hi ${almostUser.name},\n${note2.title}\n${note2.message}`);
        }

        // Send Email — "You're next!"
        if (almostUser?.email) {
          await sendEmailNotification(
            almostUser.email,
            `⏳ You're Next in Queue! — ${almostNext.booking.service.name}`,
            `<div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:24px;">
              <h2 style="color:#C9954C;">You're Next! ⏳</h2>
              <p>Hi ${almostUser.name}, there's only <strong>1 person</strong> ahead of you for <strong>${almostNext.booking.service.name}</strong>.</p>
              <p>Please get ready and head to the location.</p>
              <p style="color:#999;font-size:12px;">This is an automated notification from QueueSmart.</p>
            </div>`
          );
        }
      }

      res.json({ success: true, nowServing: next });
    } else {
      res.json({ success: true, nowServing: null, message: 'Queue is empty' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to call next' });
  }
});

// Mark as served
router.patch('/:id/served', async (req: Request, res: Response) => {
  try {
    const entry = await prisma.queueEntry.update({
      where: { id: req.params.id as string },
      data: { status: 'SERVED' },
      include: { booking: true }
    });
    await prisma.booking.update({ where: { id: entry.bookingId }, data: { status: 'PAST' } });
    io.to(`queue_${entry.businessId}`).emit('queue_update', { type: 'served', entryId: entry.id });
    io.to(`user_${entry.booking.userId}`).emit('booking_update', { type: 'status_change', bookingId: entry.bookingId, status: 'PAST' });
    res.json(entry);
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark as served' });
  }
});

// Skip / No-show
router.patch('/:id/skip', async (req: Request, res: Response) => {
  try {
    const entry = await prisma.queueEntry.update({
      where: { id: req.params.id as string },
      data: { status: 'SKIPPED' },
      include: { booking: true }
    });
    io.to(`queue_${entry.businessId}`).emit('queue_update', { type: 'skipped', entryId: entry.id });
    io.to(`user_${entry.booking.userId}`).emit('booking_update', { type: 'status_change', bookingId: entry.bookingId, status: 'SKIPPED' });
    res.json(entry);
  } catch (err) {
    res.status(500).json({ error: 'Failed to skip entry' });
  }
});

export default router;
