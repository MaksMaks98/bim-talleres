// Se lee en cada llamada para que los tests puedan fijar el entorno antes de usarlo.
export function getConfig() {
  return {
    port: Number(process.env.PORT) || 3000,
    mongoUri: process.env.MONGODB_URI,
    corsOrigin: process.env.CORS_ORIGIN,
    jwtSecret: process.env.JWT_SECRET,
    adminEmail: process.env.ADMIN_EMAIL,
    adminPasswordHash: process.env.ADMIN_PASSWORD_HASH,
  };
}
