import { Router, Request, Response } from 'express';
import { prisma } from '../index.js';
import { io } from '../index.js';
import { sendWhatsAppNotification } from '../services/whatsapp.js';
import { sendEmailNotification } from '../services/email.js';

const router = Router();

// Create booking + queue entry
router.post('/', async (req: Request, res: Response) => {
  try {
    const { userId, businessId, serviceId, date, time } = req.body;
    // Get next position in queue
    const lastEntry = await prisma.queueEntry.findFirst({
      where: { businessId },
      orderBy: { position: 'desc' }
    });
    const nextPosition = (lastEntry?.position || 0) + 1;
    const token = `QS-${nextPosition.toString().padStart(3, '0')}`;

    const booking = await prisma.booking.create({
      data: {
        userId, businessId, serviceId,
        date: new Date(date), time, token,
        status: 'UPCOMING',
        queueEntry: {
          create: { businessId, position: nextPosition, status: 'WAITING' }
        }
      },
      include: { service: true, business: true, queueEntry: true, user: { select: { name: true, email: true, phone: true } } }
    });

    // Emit real-time update to business (admin dashboard)
    io.to(`queue_${businessId}`).emit('queue_update', { type: 'new_booking', booking });

    // Notify the user via internal db
    const notification = await prisma.notification.create({
      data: {
        userId,
        title: "Booking Confirmed",
        message: `Your booking for ${booking.service.name} is confirmed. Your token is #${token.replace('QS-', '')}.`,
        type: 'BOOKING_CONFIRMED'
      }
    });

    // Fire socket notification to user so their UI updates in real-time
    io.to(`user_${userId}`).emit('notification', notification);
    io.to(`user_${userId}`).emit('booking_update', { type: 'new_booking', booking });

    // Retrieve user's email and phone for notifications
    const userToNotify = await prisma.user.findUnique({ where: { id: userId }, select: { phone: true, name: true, email: true } });
    
    // Send WhatsApp notification
    if (userToNotify?.phone) {
       await sendWhatsAppNotification(
          userToNotify.phone, 
          `Hi ${userToNotify.name},\nYour booking at QueueSmart is confirmed!\nService: ${booking.service.name}\nToken: #${token.replace('QS-','')}\nDate: ${new Date(date).toLocaleDateString()}`
       );
    }

    // Send Email notification
    if (userToNotify?.email) {
      await sendEmailNotification(
        userToNotify.email,
        `✅ Booking Confirmed — ${booking.service.name}`,
        `<div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:24px;">
          <h2 style="color:#7B2D42;margin-bottom:4px;">Booking Confirmed!</h2>
          <p style="color:#666;margin-top:0;">Hi ${userToNotify.name}, your spot has been secured.</p>
          <div style="background:#f9f7f4;border:1px solid #e8e2da;border-radius:12px;padding:20px;margin:16px 0;">
            <p style="margin:4px 0;"><strong>Service:</strong> ${booking.service.name}</p>
            <p style="margin:4px 0;"><strong>Business:</strong> ${booking.business.name}</p>
            <p style="margin:4px 0;"><strong>Date:</strong> ${new Date(date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p style="margin:4px 0;"><strong>Time:</strong> ${time}</p>
            <p style="margin:4px 0;font-size:24px;color:#7B2D42;"><strong>Token: #${token.replace('QS-','')}</strong></p>
          </div>
          <p style="color:#999;font-size:12px;">Please arrive 5 minutes before your scheduled time.</p>
        </div>`
      );
    }

    res.status(201).json(booking);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// Get user's bookings
router.get('/my/:userId', async (req: Request, res: Response) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.params.userId as string },
      include: { service: true, business: true, queueEntry: true },
      orderBy: { createdAt: 'desc' }
    });

    // Auto-sync statuses based on current time
    const now = new Date();
    for (const booking of bookings) {
      if (booking.status === 'CANCELLED') continue;

      const bookingDate = new Date(booking.date);
      const [hours, minutes] = booking.time.split(':').map(Number);
      bookingDate.setHours(hours, minutes, 0, 0);

      const serviceDuration = booking.service?.duration || 30;
      const endTime = new Date(bookingDate.getTime() + serviceDuration * 60 * 1000);

      let newStatus = booking.status;
      if (now > endTime) {
        newStatus = 'PAST';
      } else if (now >= bookingDate && now <= endTime) {
        newStatus = 'ACTIVE';
      } else {
        newStatus = 'UPCOMING';
      }

      if (newStatus !== booking.status) {
        await prisma.booking.update({
          where: { id: booking.id },
          data: { status: newStatus }
        });
        (booking as any).status = newStatus;
      }
    }

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Get all bookings for a business
router.get('/business/:businessId', async (req: Request, res: Response) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { businessId: req.params.businessId as string },
      include: { user: { select: { id: true, name: true, phone: true, email: true } }, service: true, queueEntry: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Cancel booking
router.patch('/:id/cancel', async (req: Request, res: Response) => {
  try {
    const booking = await prisma.booking.update({
      where: { id: req.params.id as string },
      data: { status: 'CANCELLED' },
      include: { queueEntry: true }
    });
    if (booking.queueEntry) {
      await prisma.queueEntry.update({
        where: { id: booking.queueEntry.id },
        data: { status: 'SKIPPED' }
      });
    }
    io.to(`queue_${booking.businessId}`).emit('queue_update', { type: 'cancelled', bookingId: booking.id });
    io.to(`user_${booking.userId}`).emit('booking_update', { type: 'cancelled', bookingId: booking.id });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ error: 'Failed to cancel booking' });
  }
});

// Get single booking
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: req.params.id as string },
      include: { service: true, business: true, queueEntry: true, user: { select: { name: true, phone: true } } }
    });
    if (!booking) { res.status(404).json({ error: 'Booking not found' }); return; }
    res.json(booking);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

export default router;
