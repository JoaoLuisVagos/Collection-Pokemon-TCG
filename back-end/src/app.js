const express = require('express');
const cors = require('cors');
const { getPool } = require('./config/db');
const { env, isDatabaseConfigured } = require('./config/env');
const cardsRoutes = require('./routes/cards.routes');
const collectionsRoutes = require('./routes/collections.routes');
const usersRoutes = require('./routes/users.routes');
const pricesRoutes = require('./routes/prices.routes');

const app = express();

app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || env.corsOrigins.includes(origin));
  },
  methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

app.get('/health/live', (req, res) => {
  res.json({ ok: true });
});

app.get('/health', async (req, res) => {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({ ok: false, database: false });
  }

  try {
    const pool = getPool();
    await pool.execute('SELECT 1');

    return res.json({ ok: true, database: true });
  } catch (error) {
    console.error(`Health check do banco falhou: ${error.message}`);
    return res.status(503).json({ ok: false, database: false });
  }
});

app.use('/cards', cardsRoutes);
app.use('/collections', collectionsRoutes);
app.use('/users', usersRoutes);
app.use('/prices', pricesRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Rota nao encontrada.' });
});

module.exports = app;