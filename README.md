# ✈️ Qoomlee Airlines — Digital Booking Platform

**Qoomlee Airlines — Shine and fly, reach the sky.**

A full-stack airline booking system built with **TypeScript**, **NestJS**, **React**, and **MongoDB**.  
Implements the Core Booking Journey (Epics 1–3) from the [Qoomlee Requirements](https://github.com/AnuchitO/qoomlee/blob/main/Requirements.md).

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19 + Vite 7 + TypeScript |
| **Backend** | NestJS 11 + Mongoose |
| **Database** | MongoDB 7 (NoSQL) |
| **State** | Zustand (sessionStorage) |
| **Validation** | class-validator (backend) + Zod (frontend) |
| **Email** | Nodemailer + Ethereal (auto fake SMTP) |

---

## Prerequisites

- **Node.js** ≥ 20
- **npm** ≥ 10
- **MongoDB** running on `localhost:27017`

### Install MongoDB (macOS)

```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb/brew/mongodb-community@7.0
```

### Install MongoDB (Docker alternative)

```bash
docker compose up -d
```

---

## Quick Start

### 1. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Seed the database

```bash
cd backend
npm run seed
```

This inserts **15 flights** and **40 fares** across 5 routes:
- BKK ↔ SIN (Singapore)
- BKK ↔ CNX (Chiang Mai — domestic)
- BKK ↔ LHR (London)
- BKK → NRT (Tokyo)

### 3. Start the backend

```bash
cd backend
npm run start:dev
```

Backend runs at **http://localhost:3000/api/v1**

### 4. Start the frontend

```bash
cd frontend
npm run dev
```

Frontend runs at **http://localhost:5173** (or next available port)

### 5. Open the app

Open your browser and go to the frontend URL. Walk through the full booking flow:

> Search → Select Flight → Passenger Details → Optional Services → Review → Payment → Confirmation

---

## API Endpoints

All endpoints are prefixed with `/api/v1`.

### Booking Flow

| Step | Method | Endpoint | Description |
|------|--------|----------|-------------|
| Search | POST | `/availability/search` | Search flights by route & date |
| Select | POST | `/booking/journey-selection` | Select flights and fares, get `bookingKey` |
| Passengers | POST | `/booking/passengers` | Add passenger details |
| Services | POST | `/booking/services` | Add optional baggage/seat/meal |
| Summary | GET | `/booking/summary?bookingKey=` | Get full price breakdown |
| Payment | POST | `/booking/payment` | Process payment, generate PNR |
| Confirmation | GET | `/booking/confirmation?bookingKey=` | Get confirmed booking |
| Retrieve | GET | `/booking/retrieve?pnr=&lastName=` | Look up booking by PNR + surname |

### Catalog

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/catalog/services` | List available ancillary services |

---

## Project Structure

```
qoomlee/
├── backend/                        # NestJS API server
│   └── src/
│       ├── main.ts                 # Bootstrap, CORS, validation pipe
│       ├── app.module.ts           # Root module
│       ├── schemas/                # Mongoose schemas
│       │   ├── flight.schema.ts
│       │   ├── fare.schema.ts
│       │   └── booking.schema.ts
│       ├── availability/           # Flight search module
│       ├── booking/                # Full booking flow module
│       │   └── dto/                # Request validation DTOs
│       ├── catalog/                # Ancillary services module
│       ├── notification/           # Email (Nodemailer + Ethereal)
│       ├── common/
│       │   └── pnr.util.ts        # 6-char PNR generator
│       └── seed.ts                 # Database seeder
├── frontend/                       # React + Vite app
│   └── src/
│       ├── App.tsx                 # Router setup
│       ├── api/index.ts            # Typed Axios API client
│       ├── store/booking.ts        # Zustand booking session store
│       ├── components/ui.tsx       # Shared UI components
│       └── pages/
│           ├── SearchPage.tsx
│           ├── FlightSelectionPage.tsx
│           ├── PassengerDetailsPage.tsx
│           ├── AncillarySelectionPage.tsx
│           ├── ReviewPage.tsx
│           ├── PaymentPage.tsx
│           ├── ConfirmationPage.tsx
│           └── BookingRetrievePage.tsx
└── docker-compose.yml              # MongoDB container (optional)
```

---

## Business Rules Implemented

| Rule | Description |
|------|-------------|
| **PNR** | Unique 6-character alphanumeric (A-Z, 0-9), collision-retry |
| **Max passengers** | Up to 9 per booking (single PNR) |
| **Payment** | Stubbed — card ending `0000` simulates decline; all others succeed |
| **International flights** | Passport fields required for routes involving LHR, SIN, NRT |
| **Domestic flights** | Passport not required (e.g., BKK ↔ CNX) |
| **Phone validation** | Digits only (enforced on frontend) |
| **Email confirmation** | Sent via Ethereal fake SMTP — preview URL in backend console logs |
| **Seat inventory** | Decremented on confirmed payment |
| **Booking retrieval** | PNR + last name lookup (case-insensitive) |

---

## Testing the API with cURL

```bash
# 1. Search flights
curl -X POST http://localhost:3000/api/v1/availability/search \
  -H "Content-Type: application/json" \
  -d '{"journeys":[{"origin":"BKK","destination":"SIN","departureDate":"2026-04-15"}],"paxCounts":{"ADT":1,"CHD":0,"INF":0}}'

# 2. Select a journey (use journeyKey and fareKey from search results)
curl -X POST http://localhost:3000/api/v1/booking/journey-selection \
  -H "Content-Type: application/json" \
  -d '{"selectedJourneys":[{"journeyKey":"QL101|20260415|BKK-SIN","fareKey":"QL101_ECO_VALUE"}]}'

# 3. Add passenger (use bookingKey from step 2)
curl -X POST http://localhost:3000/api/v1/booking/passengers \
  -H "Content-Type: application/json" \
  -d '{"bookingKey":"YOUR_BOOKING_KEY","passengers":[{"passengerTypeCode":"ADT","firstName":"John","lastName":"Doe","gender":"M","dob":"1990-01-01","contact":{"email":"john@example.com","phone":"66812345678"}}]}'

# 4. Process payment (use bookingKey from step 2)
curl -X POST http://localhost:3000/api/v1/booking/payment \
  -H "Content-Type: application/json" \
  -d '{"bookingKey":"YOUR_BOOKING_KEY","paymentMethod":{"type":"CreditCard","cardNumber":"4111111111111111","expiryMonth":"12","expiryYear":"2030","cvv":"123","cardHolderName":"John Doe"}}'

# 5. Retrieve booking by PNR (use PNR from step 4)
curl "http://localhost:3000/api/v1/booking/retrieve?pnr=YOUR_PNR&lastName=Doe"
```

---

## Environment Variables

Backend uses `.env` in the `backend/` directory:

```env
MONGO_URI=mongodb://localhost:27017/qoomlee
PORT=3000
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=                # Leave empty for auto Ethereal account
SMTP_PASS=
```

---

## License

Apache-2.0
