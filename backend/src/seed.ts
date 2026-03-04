import * as mongoose from 'mongoose';
import { FlightSchema } from './schemas/flight.schema';
import { FareSchema } from './schemas/fare.schema';

const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/qoomlee';

const flights = [
  // BKK - SIN
  { flightNumber: 'QL101', origin: 'BKK', destination: 'SIN', departureDate: '2026-04-15', departureTime: '08:00', arrivalTime: '11:30', durationMinutes: 150, seatInventory: { economy: 120, business: 20 }, status: 'Active' },
  { flightNumber: 'QL102', origin: 'BKK', destination: 'SIN', departureDate: '2026-04-15', departureTime: '14:00', arrivalTime: '17:30', durationMinutes: 150, seatInventory: { economy: 100, business: 18 }, status: 'Active' },
  { flightNumber: 'QL103', origin: 'BKK', destination: 'SIN', departureDate: '2026-04-16', departureTime: '09:30', arrivalTime: '13:00', durationMinutes: 150, seatInventory: { economy: 90, business: 15 }, status: 'Active' },
  // SIN - BKK (return)
  { flightNumber: 'QL201', origin: 'SIN', destination: 'BKK', departureDate: '2026-04-20', departureTime: '12:00', arrivalTime: '13:30', durationMinutes: 150, seatInventory: { economy: 120, business: 20 }, status: 'Active' },
  { flightNumber: 'QL202', origin: 'SIN', destination: 'BKK', departureDate: '2026-04-22', departureTime: '18:00', arrivalTime: '19:30', durationMinutes: 150, seatInventory: { economy: 100, business: 18 }, status: 'Active' },
  // BKK - CNX (domestic)
  { flightNumber: 'QL301', origin: 'BKK', destination: 'CNX', departureDate: '2026-04-15', departureTime: '07:00', arrivalTime: '08:10', durationMinutes: 70, seatInventory: { economy: 150, business: 0 }, status: 'Active' },
  { flightNumber: 'QL302', origin: 'BKK', destination: 'CNX', departureDate: '2026-04-15', departureTime: '13:00', arrivalTime: '14:10', durationMinutes: 70, seatInventory: { economy: 140, business: 0 }, status: 'Active' },
  { flightNumber: 'QL303', origin: 'BKK', destination: 'CNX', departureDate: '2026-04-16', departureTime: '10:00', arrivalTime: '11:10', durationMinutes: 70, seatInventory: { economy: 130, business: 0 }, status: 'Active' },
  // CNX - BKK (domestic return)
  { flightNumber: 'QL401', origin: 'CNX', destination: 'BKK', departureDate: '2026-04-20', departureTime: '15:00', arrivalTime: '16:10', durationMinutes: 70, seatInventory: { economy: 150, business: 0 }, status: 'Active' },
  { flightNumber: 'QL402', origin: 'CNX', destination: 'BKK', departureDate: '2026-04-22', departureTime: '19:00', arrivalTime: '20:10', durationMinutes: 70, seatInventory: { economy: 140, business: 0 }, status: 'Active' },
  // BKK - LHR (long haul)
  { flightNumber: 'QL501', origin: 'BKK', destination: 'LHR', departureDate: '2026-04-15', departureTime: '23:00', arrivalTime: '05:30', durationMinutes: 690, seatInventory: { economy: 200, business: 40 }, status: 'Active' },
  { flightNumber: 'QL502', origin: 'BKK', destination: 'LHR', departureDate: '2026-04-16', departureTime: '22:00', arrivalTime: '04:30', durationMinutes: 690, seatInventory: { economy: 180, business: 35 }, status: 'Active' },
  // LHR - BKK
  { flightNumber: 'QL601', origin: 'LHR', destination: 'BKK', departureDate: '2026-04-25', departureTime: '11:00', arrivalTime: '06:00', durationMinutes: 720, seatInventory: { economy: 200, business: 40 }, status: 'Active' },
  // BKK - NRT
  { flightNumber: 'QL701', origin: 'BKK', destination: 'NRT', departureDate: '2026-04-15', departureTime: '10:00', arrivalTime: '17:30', durationMinutes: 390, seatInventory: { economy: 160, business: 30 }, status: 'Active' },
  { flightNumber: 'QL702', origin: 'BKK', destination: 'NRT', departureDate: '2026-04-16', departureTime: '11:00', arrivalTime: '18:30', durationMinutes: 390, seatInventory: { economy: 150, business: 28 }, status: 'Active' },
];

function makeFares(flightId: mongoose.Types.ObjectId, flightNumber: string, hasBusiness: boolean) {
  const fares: any[] = [
    {
      flightId,
      fareKey: `${flightNumber}_ECO_VALUE`,
      fareClass: 'Economy',
      price: 2500,
      currency: 'THB',
      conditions: ['Non-refundable', '1 carry-on bag included'],
    },
    {
      flightId,
      fareKey: `${flightNumber}_ECO_FLEX`,
      fareClass: 'Economy',
      price: 3800,
      currency: 'THB',
      conditions: ['Refundable', '1 carry-on + 20kg checked bag included', 'Date change allowed'],
    },
  ];

  if (hasBusiness) {
    fares.push({
      flightId,
      fareKey: `${flightNumber}_BIZ`,
      fareClass: 'Business',
      price: 12000,
      currency: 'THB',
      conditions: ['Fully refundable', '2 bags included', 'Lounge access', 'Priority boarding'],
    });
  }

  return fares;
}

async function seed() {
  console.log('🌱 Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected.');

  const FlightModel = mongoose.model('Flight', FlightSchema);
  const FareModel = mongoose.model('Fare', FareSchema);

  // Clear existing
  await FlightModel.deleteMany({});
  await FareModel.deleteMany({});
  console.log('🗑️  Cleared existing flights and fares.');

  // Insert flights
  const insertedFlights = await FlightModel.insertMany(flights);
  console.log(`✈️  Inserted ${insertedFlights.length} flights.`);

  // Insert fares for each flight
  const allFares: any[] = [];
  for (const flight of insertedFlights) {
    const hasBusiness = (flight as any).seatInventory?.business > 0;
    const fares = makeFares(flight._id as mongoose.Types.ObjectId, (flight as any).flightNumber, hasBusiness);
    allFares.push(...fares);
  }

  await FareModel.insertMany(allFares);
  console.log(`💰 Inserted ${allFares.length} fares.`);

  await mongoose.disconnect();
  console.log('✅ Seed complete! Database is ready.');
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
