import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Journey, Fare, Passenger, ServiceItem, BookingSummary, BookingConfirmation } from '../api';

interface BookingState {
  // Step 1 - Search
  tripType: 'oneway' | 'roundtrip';
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  paxCount: number;
  searchResults: Journey[];

  // Step 2 - Flight selection
  selectedOutbound: { journey: Journey; fare: Fare } | null;
  selectedReturn: { journey: Journey; fare: Fare } | null;

  // Step 3 - Booking session
  bookingKey: string;

  // Step 4 - Passengers
  passengers: Passenger[];

  // Step 5 - Services
  services: ServiceItem[];

  // Step 6 - Summary
  summary: BookingSummary | null;

  // Step 7 - Confirmation
  confirmation: BookingConfirmation | null;

  // Actions
  setSearch: (s: Partial<BookingState>) => void;
  setSearchResults: (results: Journey[]) => void;
  setSelectedOutbound: (j: Journey, f: Fare) => void;
  setSelectedReturn: (j: Journey, f: Fare) => void;
  setBookingKey: (key: string) => void;
  setPassengers: (p: Passenger[]) => void;
  setServices: (s: ServiceItem[]) => void;
  setSummary: (s: BookingSummary) => void;
  setConfirmation: (c: BookingConfirmation) => void;
  reset: () => void;
}

const initial = {
  tripType: 'oneway' as const,
  origin: '',
  destination: '',
  departureDate: '',
  returnDate: '',
  paxCount: 1,
  searchResults: [],
  selectedOutbound: null,
  selectedReturn: null,
  bookingKey: '',
  passengers: [],
  services: [],
  summary: null,
  confirmation: null,
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      ...initial,
      setSearch: (s) => set((state) => ({ ...state, ...s })),
      setSearchResults: (results) => set({ searchResults: results }),
      setSelectedOutbound: (j, f) => set({ selectedOutbound: { journey: j, fare: f } }),
      setSelectedReturn: (j, f) => set({ selectedReturn: { journey: j, fare: f } }),
      setBookingKey: (key) => set({ bookingKey: key }),
      setPassengers: (p) => set({ passengers: p }),
      setServices: (s) => set({ services: s }),
      setSummary: (s) => set({ summary: s }),
      setConfirmation: (c) => set({ confirmation: c }),
      reset: () => set(initial),
    }),
    { name: 'qoomlee-booking', storage: { getItem: (k) => JSON.parse(sessionStorage.getItem(k) ?? 'null'), setItem: (k, v) => sessionStorage.setItem(k, JSON.stringify(v)), removeItem: (k) => sessionStorage.removeItem(k) } },
  ),
);
