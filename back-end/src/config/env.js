require('dotenv').config();

const configuredPort = Number(process.env.PORT);

const env = {
  port: Number.isInteger(configuredPort) && configuredPort > 0
    ? configuredPort
    : 3001,
  languageDiscountPercent: Number(process.env.LANGUAGE_DISCOUNT_PERCENT || 18),
  corsOrigins: (
    process.env.CORS_ORIGINS
    || 'https://collection-pokemon-tcg.vercel.app,https://collection-pokemon-tcg-kappa.vercel.app,http://localhost:3000'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  auth: {
    jwtSecret: process.env.JWT_SECRET || 'collection-pokemon-tcg-dev-secret',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  mysql: {
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    ssl: process.env.MYSQL_SSL === 'true',
  },
};

function isDatabaseConfigured() {
  const { host, user, database } = env.mysql;
  return Boolean(host && user && database);
}

module.exports = {
  env,
  isDatabaseConfigured,
};