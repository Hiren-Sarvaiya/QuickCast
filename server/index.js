require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => {
    console.error('[index] MongoDB connection failed');
    console.error(err);
  });

app.use('/api/auth', require('./routes/auth'));
app.use('/api/polls', require('./routes/polls'));

app.use((req, res) => {
  return res.status(404).json({ error: 'Route not found' });
});

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server running on port ${process.env.PORT || 5000}`);
});
