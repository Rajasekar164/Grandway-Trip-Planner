# Grandway – Trip Planner & Checkout

A premium full-stack trip planning and hotel booking platform built with Next.js, React, TypeScript and Razorpay.

Grandway allows travellers to explore destinations, discover hotels, plan trips, manage bookings and complete payments through an integrated checkout experience.

## Features

### 1. Authentication & Authorization
- User login and logout.
- JWT-based authentication.
- Secure HTTP-only session cookies.
- Role-based access for travellers and travel agents.
- Server-side authorization and booking ownership validation.
- Protected application routes.

### 2. Destination Discovery & Itinerary Planning
- Destination discovery and details.
- Interactive itinerary explorer.
- Interactive map integration using Leaflet.
- Destination markers and map interactions.
- Route calculation through API endpoints.
- Responsive destination pages.

### 3. Hotel Discovery & Booking
- Hotel listings for multiple destinations.
- Individual hotel detail pages.
- Hotel search and selection.
- Room and travel date selection.
- Shopping cart management.
- Checkout flow.
- Booking data validation.

### 4. Razorpay Payment Integration
- Razorpay Test Mode integration.
- Server-side order creation.
- Secure payment signature verification.
- Payment status management.
- Booking confirmation after successful payment.
- Payment failure and cancellation handling.

### 5. Razorpay Webhook Integration
- Dedicated Razorpay webhook API endpoint.
- HMAC SHA-256 webhook signature verification.
- Payment event processing.
- Duplicate payment event handling.
- Booking payment status synchronization.

### 6. Live Flight Tracking
- Real-time-style flight updates using Server-Sent Events (SSE).
- Automatic updates every four seconds.
- Flight status monitoring.
- Boarding gate and terminal updates.
- Connection and reconnection handling.
- Offline status detection.
- Browser notifications for flight changes.
- Automatic EventSource cleanup.

### 7. My Trips
- Traveller booking history.
- Booking status information.
- Payment details.
- Booking confirmation details.
- Live flight tracking within bookings.

## Technology Stack

| Technology | Usage |
|---|---|
| Next.js 16 | Full-stack application framework |
| React 19 | UI development |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| React Hook Form | Form management |
| Zod | Form and data validation |
| Razorpay | Payment integration |
| Leaflet | Interactive maps |
| Server-Sent Events | Live flight updates |
| JWT | Authentication |
| Node.js | Backend runtime |

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── bookings/
│   │   ├── destinations/
│   │   ├── flights/
│   │   ├── hotels/
│   │   └── payments/
│   ├── agent/
│   ├── cart/
│   ├── checkout/
│   ├── confirmation/
│   ├── destinations/
│   ├── hotels/
│   ├── login/
│   ├── my-trips/
│   └── payment/
├── components/
│   ├── destinations/
│   ├── flights/
│   ├── hotels/
│   └── layout/
├── context/
├── data/
├── lib/
└── types/
```

## Installation & Setup

### Prerequisites

- Node.js
- npm
- Razorpay Test Mode account for payment testing

### 1. Clone the Repository

```bash
git clone https://github.com/Rajasekar164/Grandway-Trip-Planner.git
cd Grandway-Trip-Planner
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
JWT_SECRET=your_secure_jwt_secret

PAYMENT_KEY_ID=your_razorpay_test_key_id
PAYMENT_KEY_SECRET=your_razorpay_test_key_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret

NEXT_PUBLIC_MAP_TOKEN=your_map_token
```

Use your own credentials. Never commit `.env.local` or expose private keys.

Refer to `.env.example` for the environment variable template.

### 4. Start Development Server

```bash
npm run dev
```

Open:

http://localhost:3000

### 5. Production Build

```bash
npm run build
npm run start
```

## Main Application Routes

| Route | Description |
|---|---|
| `/` | Grandway homepage |
| `/login` | User authentication |
| `/agent` | Travel agent dashboard |
| `/destinations/[slug]` | Destination details |
| `/destinations/[slug]/hotels` | Hotels for a destination |
| `/hotels/[hotelId]` | Hotel details |
| `/cart` | Selected hotels |
| `/checkout` | Checkout |
| `/payment/[bookingId]` | Razorpay payment |
| `/confirmation/[bookingId]` | Booking confirmation |
| `/my-trips` | Traveller bookings |

## Important API Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/auth/login` | POST | User login |
| `/api/auth/logout` | POST | User logout |
| `/api/auth/me` | GET | Current user |
| `/api/destinations` | GET | Destination listing |
| `/api/hotels` | GET | Hotel listing |
| `/api/bookings` | GET / POST | Booking management |
| `/api/payments/create-order` | POST | Create Razorpay order |
| `/api/payments/verify` | POST | Verify payment |
| `/api/payments/webhook` | POST | Process Razorpay webhook |
| `/api/flights/[bookingId]/stream` | GET | Live flight updates |

## Security

- Secure authentication cookies.
- Server-side role and ownership checks.
- Server-side booking amount calculation.
- Razorpay payment signature verification.
- Webhook signature verification.
- Environment-based secret management.
- No private credentials committed to the repository.

## Testing

The application includes functionality for testing:

- Authentication and role-based access.
- Destination and hotel discovery.
- Cart and checkout workflows.
- Razorpay Test Mode payments.
- Payment signature verification.
- Booking confirmation.
- Live flight updates and browser notifications.
- Webhook duplicate-event handling.

**Note:** Razorpay webhook delivery requires a publicly accessible HTTPS endpoint configured in the Razorpay Dashboard. The local webhook endpoint is implemented, but external webhook delivery must be tested separately.

## Design

Grandway uses a premium Emerald & Platinum visual theme.

- Deep Emerald: `#103C34`
- Emerald: `#176B58`
- Platinum: `#C8D0CE`
- Mist White: `#F5F7F4`

The interface is designed to provide a clean, premium and responsive travel-booking experience.

## Repository

**GitHub:** https://github.com/Rajasekar164/Grandway-Trip-Planner

## Project Status

Grandway is an educational full-stack mini project demonstrating authentication, destination discovery, hotel booking, payment integration, webhook processing and live flight tracking.