import mongoose from 'mongoose';

export async function connectMongo({ mongoUri, mongoDbName }) {
  mongoose.set('strictQuery', true);

  await mongoose.connect(mongoUri, {
    dbName: mongoDbName,
    serverSelectionTimeoutMS: 5000,
  });

  return mongoose.connection;
}

export async function disconnectMongo() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}