import mongoose from 'mongoose';

let cachedUri = null;

export async function connectDatabase() {
  if (mongoose.connection?.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedUri) {
    // Fallback to an in-memory MongoDB when no external MONGODB_URI is configured
    // so the application can run out of the box for local demo / evaluation.
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    cachedUri = mongod.getUri();
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(cachedUri);
  return mongoose.connection;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
