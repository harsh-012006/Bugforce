export function loadConfig(env = process.env) {
  const port = Number(env.API_PORT || env.PORT || 4000);
  const mongoUri = (env.MONGO_URI || '').trim();
  const mongoDbName = (env.MONGO_DB_NAME || 'bugforge').trim();
  const storageMode = (env.STORAGE_MODE || 'auto').trim().toLowerCase();
  const useMongo = storageMode === 'mongo' || (storageMode === 'auto' && mongoUri.length > 0);

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error('API_PORT must be a positive integer.');
  }

  if (env.NODE_ENV === 'production' && !useMongo) {
    throw new Error('MONGO_URI is required in production.');
  }

  return {
    port,
    mongoUri,
    mongoDbName,
    storageMode,
    useMongo,
  };
}