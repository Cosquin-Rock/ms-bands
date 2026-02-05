/**
 * Configuración centralizada de variables de entorno.
 * Todas las variables sensibles (MongoDB, etc.) deben definirse en .env
 * y se cargan vía ConfigModule.
 */
export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  mongodb: {
    uri: process.env.MONGODB_URI,
  },
  cors: {
    origin: process.env.CORS_ORIGIN ?? '*',
  },
});
