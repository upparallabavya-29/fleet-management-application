require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const loggerMiddleware = require('./middlewares/logger');
const notFoundMiddleware = require('./middlewares/notFound');

const userRoutes = require('./routes/user.routes');
const vehicleRoutes = require('./routes/vehicle.routes');
const tripRoutes = require('./routes/trip.routes');
const analyticsRoutes = require('./routes/analytics.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(loggerMiddleware);

app.use('/users', userRoutes);

app.use('/vehicles', vehicleRoutes);

app.use('/trips', tripRoutes);

app.use('/analytics', analyticsRoutes);

app.get('/', (req, res) => {
    res.send('Fleet Management API is running');
});

app.use(notFoundMiddleware);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
