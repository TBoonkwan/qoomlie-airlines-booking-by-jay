import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// ─── Types ────────────────────────────────────────────────────────────────────

export interface JourneySearch {
  origin: string;
  destination: string;
  departureDate: string;
}

export interface PaxCounts {
  ADT: number;
  CHD: number;
  INF: number;
}

export interface Fare {
  fareKey: string;
  fareClass: string;
  price: number;
  currency: string;
  conditions: string[];
}

export interface Journey {
  journeyKey: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  seatInventory: { economy: number; business: number };
  fares: Fare[];
}

export interface SearchResponse {
  journeys: Journey[];
  error?: string;
}

export interface SelectedJourney {
  journeyKey: string;
  fareKey: string;
  fareClass: string;
  price: number;
  currency: string;
  origin: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  flightNumber: string;
  durationMinutes: number;
}

export interface TravelDocument {
  typeCode: string;
  number: string;
  expiryDate: string;
  issuingCountryCode: string;
  nationality?: string;
}

export interface Passenger {
  passengerTypeCode: string;
  firstName: string;
  lastName: string;
  gender: string;
  dob: string;
  travelDocuments?: TravelDocument[];
  contact: { email: string; phone: string };
}

export interface ServiceItem {
  serviceCode: string;
  segmentKey: string;
  passengerKey: string;
}

export interface AncillaryService {
  serviceCode: string;
  category: string;
  description: string;
  price: number;
  currency: string;
}

export interface BookingSummary {
  bookingKey: string;
  status: string;
  journeys: SelectedJourney[];
  passengers: (Passenger & { passengerKey: string })[];
  services: ServiceItem[];
  pricing: {
    baseFare: number;
    taxes: number;
    ancillaries: number;
    total: number;
    currency: string;
  };
}

export interface BookingConfirmation {
  pnr: string;
  bookingStatus: string;
  passengers: (Passenger & { passengerKey: string })[];
  itinerary: SelectedJourney[];
  services: ServiceItem[];
  totalAmount: number;
  currency: string;
  boardingPassEligibility?: boolean;
}

// ─── API Functions ─────────────────────────────────────────────────────────── 

export const searchFlights = (payload: {
  journeys: JourneySearch[];
  returnDate?: string;
  paxCounts?: PaxCounts;
  currencyCode?: string;
  channel?: string;
}) => api.post<SearchResponse>('/availability/search', payload).then((r) => r.data);

export const selectJourneys = (payload: {
  selectedJourneys: { journeyKey: string; fareKey: string }[];
}) =>
  api
    .post<{ bookingKey: string; totalAmount: number; currency: string }>(
      '/booking/journey-selection',
      payload,
    )
    .then((r) => r.data);

export const addPassengers = (payload: { bookingKey: string; passengers: Passenger[] }) =>
  api.post('/booking/passengers', payload).then((r) => r.data);

export const addServices = (payload: { bookingKey: string; services: ServiceItem[] }) =>
  api.post('/booking/services', payload).then((r) => r.data);

export const getBookingSummary = (bookingKey: string) =>
  api.get<BookingSummary>(`/booking/summary?bookingKey=${bookingKey}`).then((r) => r.data);

export const processPayment = (payload: {
  bookingKey: string;
  paymentMethod: {
    type: string;
    cardNumber: string;
    expiryMonth: string;
    expiryYear: string;
    cvv: string;
    cardHolderName: string;
  };
  billingAddress?: { country: string };
}) => api.post('/booking/payment', payload).then((r) => r.data);

export const getConfirmation = (bookingKey: string) =>
  api
    .get<BookingConfirmation>(`/booking/confirmation?bookingKey=${bookingKey}`)
    .then((r) => r.data);

export const retrieveBooking = (pnr: string, lastName: string) =>
  api
    .get<BookingConfirmation>(`/booking/retrieve?pnr=${pnr}&lastName=${lastName}`)
    .then((r) => r.data);

export const getCatalogServices = (segmentKey?: string) =>
  api
    .get<{ services: AncillaryService[] }>(
      `/catalog/services${segmentKey ? `?segmentKey=${segmentKey}` : ''}`,
    )
    .then((r) => r.data);

export default api;
