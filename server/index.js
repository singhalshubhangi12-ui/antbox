require('dotenv').config();
const express = require('express');
const cors = require('cors');
const dataStore = require('./services/dataStore');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((s) => s.trim())
  : ['http://localhost:5173', 'http://127.0.0.1:5173'];

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (curl, Postman, same-origin) or configured dev origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.use('/api', apiRoutes);

app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

dataStore.init(process.env.MONGODB_URI).then(() => {
  app.listen(PORT, () => {
    console.log(`TrustFlow AI server running on http://localhost:${PORT}`);
  });
});
