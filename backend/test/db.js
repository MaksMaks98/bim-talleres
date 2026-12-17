import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let server;

export async function conectarBaseDeTest() {
  server = await MongoMemoryServer.create();
  await mongoose.connect(server.getUri());
}

export async function limpiarBaseDeTest() {
  const { collections } = mongoose.connection;
  await Promise.all(Object.values(collections).map((c) => c.deleteMany({})));
}

export async function desconectarBaseDeTest() {
  await mongoose.disconnect();
  if (server) await server.stop();
}
