# How to Run in Production Mode

## Quick Start

### Method 1: Using npm script (Recommended)

```bash
npm run start:prod
```

### Method 2: Set environment variable directly

```bash
NODE_ENV=production npm start
```

### Method 3: Set in your .env file

Add this line to your `.env` file:
```env
NODE_ENV=production
```

Then run:
```bash
npm start
```

## Setup Production Database

Before running in production, make sure your `.env` file has the production database configured:

```env
NODE_ENV=production
MONGODB_URI_PROD=mongodb+srv://username:password@cluster.mongodb.net/clubio_production?retryWrites=true&w=majority
```

Or if using the same cluster with different database name:

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME_PROD=clubio_production
```

## Verify Production Mode

When you start the server in production mode, you should see:

```
🔌 Connecting to PRODUCTION database...
📦 Database: clubio_production
🌐 Environment: production
✅ MongoDB Connected: cluster0-shard-00-00.mongodb.net
📊 Database Name: clubio_production
🚀 Server running in production mode on http://0.0.0.0:5001
```

## Switch Back to Development

To switch back to development mode:

```bash
npm run dev
```

Or set in `.env`:
```env
NODE_ENV=development
```

## Available Scripts

- `npm run dev` - Development mode (auto-reload with nodemon)
- `npm run start:prod` - Production mode (no auto-reload)
- `npm run dev:prod` - Production mode with nodemon (for testing production locally)
- `npm start` - Uses NODE_ENV from .env or defaults to development

