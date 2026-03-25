import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding QueueSmart database...');

  // Clear existing data
  await prisma.queueEntry.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.service.deleteMany();
  await prisma.business.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const hashedPass = await bcrypt.hash('password123', 10);
  
  const superAdmin = await prisma.user.create({
    data: { name: 'System Admin', email: 'admin@queuesmart.com', password: hashedPass, role: 'SUPER_ADMIN', phone: '+91 99999 00000' }
  });

  const businessOwner = await prisma.user.create({
    data: { name: 'Aryan Sharma', email: 'aryan@luxeaura.com', password: hashedPass, role: 'BUSINESS_ADMIN', phone: '+91 98765 43210' }
  });

  const user1 = await prisma.user.create({
    data: { name: 'Sanya Malhotra', email: 'sanya@email.com', password: hashedPass, role: 'USER', phone: '+91 91234 56780' }
  });

  const user2 = await prisma.user.create({
    data: { name: 'Rahul Varma', email: 'rahul@email.com', password: hashedPass, role: 'USER', phone: '+91 91234 56781' }
  });

  const user3 = await prisma.user.create({
    data: { name: 'Priya Singh', email: 'priya@email.com', password: hashedPass, role: 'USER', phone: '+91 91234 56782' }
  });

  // Create businesses
  const salon = await prisma.business.create({
    data: {
      name: 'Luxe Aura Hair Studio',
      category: 'Salon & Spa',
      address: '124 Premium Avenue, Bandra West, Mumbai',
      description: 'Premium hair styling and spa services in the heart of Bandra.',
      phone: '+91 98765 43210',
      website: 'www.luxeaura.com',
      verified: true,
      ownerId: businessOwner.id,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1521590832167-7bfcfaa6362f?w=600',
        'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600',
        'https://images.unsplash.com/photo-1496440737103-cd596325d314?w=600'
      ])
    }
  });

  const hospital = await prisma.business.create({
    data: {
      name: 'Central Lifeline Hospital',
      category: 'Hospitals & Clinics',
      address: 'Andheri East, Sector 4, Mumbai',
      description: 'Multi-specialty hospital with state-of-the-art facilities.',
      phone: '+91 22 3456 7890',
      verified: true,
      images: JSON.stringify(['https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600'])
    }
  });

  const bank = await prisma.business.create({
    data: {
      name: 'State Elite Bank',
      category: 'Banks & Finance',
      address: 'Nariman Point Business Wing, Mumbai',
      description: 'Premier banking services with priority queue management.',
      phone: '+91 22 8765 4321',
      verified: true,
      images: JSON.stringify(['https://images.unsplash.com/photo-1501167733671-5c89cd5f5c87?w=600'])
    }
  });

  const govOffice = await prisma.business.create({
    data: {
      name: 'Regional Passport Office',
      category: 'Government Offices',
      address: 'BKC Road, Complex 8, Mumbai',
      description: 'Government passport services with digital queue management.',
      verified: true,
      images: JSON.stringify(['https://images.unsplash.com/photo-1574681755513-583ed81335cb?w=600'])
    }
  });

  const spa = await prisma.business.create({
    data: {
      name: 'Tranquil Spa Retreat',
      category: 'Salon & Spa',
      address: 'Juhu Tara Road, Mumbai',
      description: 'Luxury spa and wellness center.',
      phone: '+91 98765 11111',
      verified: false,
      images: JSON.stringify(['https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600'])
    }
  });

  // Create services
  const salonServices = await Promise.all([
    prisma.service.create({ data: { name: 'Premium Haircut & Styling', duration: 45, price: 850, businessId: salon.id } }),
    prisma.service.create({ data: { name: 'Keratin Treatment', duration: 120, price: 3500, businessId: salon.id } }),
    prisma.service.create({ data: { name: 'Signature Facial Space', duration: 60, price: 2200, businessId: salon.id } }),
    prisma.service.create({ data: { name: 'Beard Trimming & Spa', duration: 30, price: 400, businessId: salon.id } }),
  ]);

  await Promise.all([
    prisma.service.create({ data: { name: 'General Checkup', duration: 30, price: 500, businessId: hospital.id } }),
    prisma.service.create({ data: { name: 'Specialist Consultation', duration: 45, price: 1200, businessId: hospital.id } }),
    prisma.service.create({ data: { name: 'Lab Test Package', duration: 20, price: 2500, businessId: hospital.id } }),
  ]);

  await Promise.all([
    prisma.service.create({ data: { name: 'Account Opening', duration: 45, price: 0, businessId: bank.id } }),
    prisma.service.create({ data: { name: 'Loan Consultation', duration: 30, price: 0, businessId: bank.id } }),
    prisma.service.create({ data: { name: 'Fixed Deposit', duration: 20, price: 0, businessId: bank.id } }),
  ]);

  await Promise.all([
    prisma.service.create({ data: { name: 'New Passport Application', duration: 30, price: 1500, businessId: govOffice.id } }),
    prisma.service.create({ data: { name: 'Passport Renewal', duration: 20, price: 1500, businessId: govOffice.id } }),
  ]);

  await Promise.all([
    prisma.service.create({ data: { name: 'Swedish Massage', duration: 60, price: 2500, businessId: spa.id } }),
    prisma.service.create({ data: { name: 'Aromatherapy', duration: 90, price: 3500, businessId: spa.id } }),
  ]);

  // Create some bookings with queue entries
  const booking1 = await prisma.booking.create({
    data: {
      userId: user1.id, businessId: salon.id, serviceId: salonServices[1].id,
      date: new Date(), time: '11:00', status: 'ACTIVE', token: 'QS-044',
      queueEntry: { create: { businessId: salon.id, position: 44, status: 'WAITING' } }
    }
  });

  const booking2 = await prisma.booking.create({
    data: {
      userId: user2.id, businessId: salon.id, serviceId: salonServices[2].id,
      date: new Date(), time: '11:15', status: 'UPCOMING', token: 'QS-045',
      queueEntry: { create: { businessId: salon.id, position: 45, status: 'WAITING' } }
    }
  });

  const booking3 = await prisma.booking.create({
    data: {
      userId: user3.id, businessId: salon.id, serviceId: salonServices[0].id,
      date: new Date(), time: '11:30', status: 'UPCOMING', token: 'QS-046',
      queueEntry: { create: { businessId: salon.id, position: 46, status: 'WAITING' } }
    }
  });

  console.log('✅ Database seeded successfully!');
  console.log(`   👤 Super Admin: admin@queuesmart.com / password123`);
  console.log(`   👔 Business Admin: aryan@luxeaura.com / password123`);
  console.log(`   👥 Users: sanya@email.com, rahul@email.com, priya@email.com`);
  console.log(`   🏢 ${5} businesses created with services`);
  console.log(`   📋 ${3} demo bookings created`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
