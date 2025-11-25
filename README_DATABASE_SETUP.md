# Database Setup Guide

This project supports separate databases for development and production environments.

## Environment-Based Database Selection

The application automatically selects the appropriate database based on the `NODE_ENV` environment variable:

- **Development**: Uses `MONGODB_URI_DEV` or `MONGODB_DB_NAME_DEV`
- **Production**: Uses `MONGODB_URI_PROD` or `MONGODB_DB_NAME_PROD`

## Setup Instructions

### 1. Create Environment File

Copy the example environment file:

```bash
cp .env.example .env
```

### 2. Configure Development Database

For development, set these variables in your `.env` file:

```env
NODE_ENV=development
MONGODB_URI_DEV=mongodb+srv://username:password@cluster.mongodb.net/clubio_development?retryWrites=true&w=majority
```

Or use a single URI with a database name:

```env
NODE_ENV=development
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME_DEV=clubio_development
```

### 3. Configure Production Database

For production, set these variables:

```env
NODE_ENV=production
MONGODB_URI_PROD=mongodb+srv://username:password@cluster.mongodb.net/clubio_production?retryWrites=true&w=majority
```

Or use a single URI with a database name:

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME_PROD=clubio_production
```

## Running the Application

### Development Mode

```bash
npm run dev
```

This will:
- Set `NODE_ENV=development` (if not already set)
- Connect to the development database
- Use `clubio_development` as the default database name

### Production Mode

```bash
NODE_ENV=production npm start
```



Or set it in your environment:

```bash
export NODE_ENV=production
npm start
```

This will:
- Connect to the production database
- Use `clubio_production` as the default database name

## Environment Variables Priority

The database selection follows this priority:

1. **For Production (`NODE_ENV=production`)**:
   - `MONGODB_URI_PROD` (highest priority)
   - `MONGODB_URI` + `MONGODB_DB_NAME_PROD`
   - Fallback to default connection string

2. **For Development (default)**:
   - `MONGODB_URI_DEV` (highest priority)
   - `MONGODB_URI` + `MONGODB_DB_NAME_DEV`
   - Fallback to default connection string

## Best Practices

1. **Never commit `.env` file** - It contains sensitive credentials
2. **Use different MongoDB clusters** for production and development
3. **Use strong passwords** for production database
4. **Enable MongoDB authentication** in production
5. **Use connection string with database name** for clarity

## Example MongoDB Atlas Setup

### Development Database
```
Connection String: mongodb+srv://dev_user:dev_password@cluster0.mongodb.net/clubio_development?retryWrites=true&w=majority
```

### Production Database
```
Connection String: mongodb+srv://prod_user:prod_password@cluster0.mongodb.net/clubio_production?retryWrites=true&w=majority
```

## Verification

When the server starts, you'll see logs indicating which database is being used:

```
🔌 Connecting to DEVELOPMENT database...
📦 Database: clubio_development
🌐 Environment: development
✅ MongoDB Connected: cluster0-shard-00-00.mongodb.net
📊 Database Name: clubio_development
```

For production:
```
🔌 Connecting to PRODUCTION database...
📦 Database: clubio_production
🌐 Environment: production
✅ MongoDB Connected: cluster0-shard-00-00.mongodb.net
📊 Database Name: clubio_production
```

