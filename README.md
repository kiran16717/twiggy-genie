
# Twiggy Genie 🍽️

Twiggy Genie is a food ordering web application designed to help users explore restaurants, discover dishes, and manage food preferences.

## Features

- Explore available restaurants.
- Search restaurants by name, city, or cuisine.
- Browse restaurant menus.
- Save dietary preferences.
- Filter dishes based on dietary preferences and allergens.
- Add dishes to cart.
- Preview cart and order total.
- Place and track orders.
- Cancel orders.

## Technology Stack

**Frontend**
- React.js
- Vite
- HTML
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcryptjs

**Data**
- JSON-based restaurant, dish, and user data.

## Project Structure

```text
twiggy-genie/
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
├── server/
│   ├── server.js
│   ├── dishes.json
│   ├── restaurants.json
│   ├── intents.json
│   └── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/kiran16717/twiggy-genie.git
cd twiggy-genie
```

### 2. Install backend dependencies

```bash
npm install --prefix server
```

### 3. Install frontend dependencies

```bash
npm install --prefix client
```

### 4. Start the backend

```bash
npm start --prefix server
```

The backend runs on port 5000 by default.

### 5. Start the frontend

Open another terminal and run:

```bash
npm run dev --prefix client
```

Open the local URL displayed by Vite, usually:

http://localhost:5173

## Production Build

To create the frontend production build:

```bash
npm run build --prefix client
```

The Express server can serve the production frontend from `client/dist`.

## Future Improvements

- Persistent database integration.
- Online payment integration.
- Improved order management.
- Production deployment.

## Live Deployment

Live Application: https://twiggy-genie-vercel-ivory.vercel.app/

## Deployment Notes

The application is deployed on Vercel. User data is currently stored temporarily in the serverless environment and is not guaranteed to persist after restarts.

## Test Instructions

Create a new account using the Register option, then log in to explore the application.

## AI Usage Log

AI tools were used for debugging, code assistance, documentation, and deployment troubleshooting.

## Feature Status

- Restaurant discovery: Implemented
- Menu browsing and dietary filtering: Implemented
- Cart management: Implemented
- Order placement and tracking: Implemented
- Order cancellation: Implemented

## Author

Kiran Kumari

GitHub: https://github.com/kiran16717
