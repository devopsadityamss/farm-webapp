require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const farmRoutes = require('./routes/farms');
const soilTestRoutes = require('./routes/soilTests');
const cropPlanRoutes = require('./routes/cropPlans');

const app = express();
connectDB();

app.use(cors({ origin: 'http://localhost:5173', credentials: false }));
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Farm API is running');
});

app.use('/api/auth', authRoutes);
app.use('/api/farms', farmRoutes);
app.use('/api/soil-tests', soilTestRoutes);
app.use('/api/crop-plans', cropPlanRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ API listening on port ${PORT}`));
