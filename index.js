require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const loggerMiddleware = require('./middlewares/logger');
const notFoundMiddleware = require('./middlewares/notFound');

// Import Routes
const userRoutes = require('./routes/user.routes');
const vehicleRoutes = require('./routes/vehicle.routes');
const tripRoutes = require('./routes/trip.routes');
const analyticsRoutes = require('./routes/analytics.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Global Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(loggerMiddleware); // Logger for all requests

// Routes
// User Routes (e.g., /users/signup) - Requirement doesn't specify prefix, but /users/signup is standard
// or just /signup at root? usually mapped to module. let's use /users
app.use('/users', userRoutes);

// Vehicle Routes
app.use('/vehicles', vehicleRoutes);

// Trip Routes
app.use('/trips', tripRoutes);

// Analytics Routes
app.use('/analytics', analyticsRoutes);

// Root Route
app.get('/', (req, res) => {
    res.send('Fleet Management API is running');
});

// 404 Handler - Must be last
app.use(notFoundMiddleware);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
