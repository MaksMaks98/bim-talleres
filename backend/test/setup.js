import { randomBytes, scryptSync } from 'node:crypto';

// Variables de entorno de test: ficticias, nunca se lee ningún .env.
const salt = randomBytes(16).toString('hex');
const hash = scryptSync('clave-de-prueba-123', salt, 64).toString('hex');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'secreto-solo-para-tests';
process.env.ADMIN_EMAIL = 'admin@example.com';
process.env.ADMIN_PASSWORD_HASH = `${salt}:${hash}`;

// La versión por defecto de mongodb-memory-server (8.x) no arranca en esta máquina.
process.env.MONGOMS_VERSION ??= '7.0.14';
