import mongoose from 'mongoose';

let cachedUri = null;
let connectPromise = null;

async function resolveUri() {
  if (cachedUri) return cachedUri;

  const configured = process.env.MONGODB_URI;
  if (configured) {
    cachedUri = configured;
    return cachedUri;
  }

  if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
    throw new Error(
      'MONGODB_URI is not configured. Set it to a MongoDB connection string (for example a free MongoDB Atlas cluster) in the Vercel project environment variables.'
    );
  }

  // Fallback to an in-memory MongoDB when no external MONGODB_URI is configured
  // so the application can run out of the box for local demo / evaluation.
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const mongod = await MongoMemoryServer.create();
  cachedUri = mongod.getUri();
  return cachedUri;
}

async function connect() {
  const uri = await resolveUri();
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  return mongoose.connection;
}

export async function connectDatabase() {
  if (mongoose.connection?.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectPromise) {
    connectPromise = connect();
    // Let the next request retry instead of reusing a rejected promise.
    connectPromise.catch(() => {
      connectPromise = null;
    });
  }

  return connectPromise;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
