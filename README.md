# Whisk Bakery

A full-stack bakery e-commerce app with a customer storefront and an admin dashboard.

Live Demo: https://whiskbasel.vercel.app/shop/home

## Features
### Customers
  - Sign up and log in
  - Browse, filter, sort, and search products
  - Manage a cart and delivery addresses
  - Checkout with PayPal (sandbox, no real money)
  - View order hisotry and order details

### Admins
  - Add and edit products, prices, stock and images
  - View and manage orders

## Tech Stack
- Frontend: React, Vite, Redux Toolkit, React Router, and Tailwind CSS
- Backend: Node.js, Express, and MongoDB
- Services: Cloudinary (images), PayPal Sandbox (simulated payments), and Vercel (hosting)

## Setup

For the setup, you need Node.js, a MongoDB database, a Cloudinary account, and a PayPal sandbox account.

1. Clone the repo
```bash
  git clone https://github.com/beso525/Whisk-Bakery.git
  cd Whisk-Bakery
```

2. Create a .env file and set up the following
```env
  MONGO_URI=
  JWT_SECRET=
  PAYPAL_CLIENT_ID=
  PAYPAL_CLIENT_SECRET=
  CLOUD_API_KEY=
  CLOUD_API_SECRET=
  PORT=5000
```

3. Start the server
```bash
  cd server
  npm install
  npm run dev
```
4. In a second terminal, start the client
```bash
  cd client
  npm install
  npm run dev
```
5. Open http://localhost:5173

To create an admin account, register normally then in MongoDB, change the user's role to admin