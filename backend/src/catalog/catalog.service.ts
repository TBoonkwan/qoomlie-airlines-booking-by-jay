import { Injectable } from '@nestjs/common';

const SERVICES = [
  { serviceCode: 'BG15', category: 'Baggage', description: 'Extra baggage 15kg', price: 500, currency: 'THB' },
  { serviceCode: 'BG20', category: 'Baggage', description: 'Extra baggage 20kg', price: 800, currency: 'THB' },
  { serviceCode: 'BG30', category: 'Baggage', description: 'Extra baggage 30kg', price: 1200, currency: 'THB' },
  { serviceCode: 'MEAL_STD', category: 'Meal', description: 'Standard meal', price: 250, currency: 'THB' },
  { serviceCode: 'MEAL_VEG', category: 'Meal', description: 'Vegetarian meal', price: 250, currency: 'THB' },
  { serviceCode: 'SEAT_EXTRA', category: 'Seat', description: 'Extra legroom seat', price: 600, currency: 'THB' },
  { serviceCode: 'SEAT_WIN', category: 'Seat', description: 'Window seat', price: 300, currency: 'THB' },
  { serviceCode: 'SEAT_AIS', category: 'Seat', description: 'Aisle seat', price: 300, currency: 'THB' },
];

@Injectable()
export class CatalogService {
  getServices(segmentKey?: string) {
    // In a real system, filter by segment; here we return all available services
    return { services: SERVICES, segmentKey: segmentKey ?? 'all' };
  }
}
