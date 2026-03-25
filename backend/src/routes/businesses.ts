import { Router, Request, Response } from 'express';
import { prisma, io } from '../index.js';

const router = Router();

// List all businesses (with optional category filter)
router.get('/', async (req: Request, res: Response) => {
  try {
    const { category, ownerId } = req.query;
    const where: any = {};
    if (category && category !== 'all') where.category = String(category);
    if (ownerId) where.ownerId = String(ownerId);
    const businesses = await prisma.business.findMany({
      where,
      include: { services: true, _count: { select: { bookings: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(businesses);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch businesses' });
  }
});

// Get single business with services
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const business = await prisma.business.findUnique({
      where: { id: req.params.id },
      include: { services: true, queueEntries: { where: { status: { in: ['WAITING', 'SERVING'] } }, orderBy: { position: 'asc' } } }
    });
    if (!business) { res.status(404).json({ error: 'Business not found' }); return; }
    res.json(business);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch business' });
  }
});

// Create business
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, category, address, description, phone, website, ownerId, images } = req.body;
    const business = await prisma.business.create({
      data: { name, category, address, description, phone, website, ownerId, images: JSON.stringify(images || []) }
    });
    io.emit('global_update', { type: 'BUSINESS_CREATED', businessId: business.id });
    res.status(201).json(business);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create business' });
  }
});

// Update business
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { name, category, address, description, phone, website, verified, images } = req.body;
    const data: any = {};
    if (name) data.name = name;
    if (category) data.category = category;
    if (address) data.address = address;
    if (description !== undefined) data.description = description;
    if (phone !== undefined) data.phone = phone;
    if (website !== undefined) data.website = website;
    if (verified !== undefined) data.verified = verified;
    if (images) data.images = JSON.stringify(images);
    const business = await prisma.business.update({ where: { id: req.params.id }, data });
    io.emit('global_update', { type: 'BUSINESS_UPDATED', businessId: business.id });
    res.json(business);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update business' });
  }
});

// --- SERVICE MANAGEMENT ENDPOINTS ---

// Add a new service to a business
router.post('/:id/services', async (req: Request, res: Response) => {
  try {
    const { name, duration, price, address, image } = req.body;
    const service = await prisma.service.create({
      data: {
        name,
        duration: Number(duration),
        price: Number(price),
        address,
        image,
        businessId: req.params.id
      }
    });
    io.emit('global_update', { type: 'SERVICE_CREATED', businessId: req.params.id });
    res.status(201).json(service);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add service' });
  }
});

// Delete a service
router.delete('/:id/services/:serviceId', async (req: Request, res: Response) => {
  try {
    await prisma.service.delete({ where: { id: req.params.serviceId } });
    io.emit('global_update', { type: 'SERVICE_DELETED', businessId: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete service' });
  }
});

export default router;
