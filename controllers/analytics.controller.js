const UserModel = require('../models/user.model');
const VehicleModel = require('../models/vehicle.model');
const TripModel = require('../models/trip.model');

const getAnalytics = async (req, res) => {
    try {
        // Execute queries in parallel
        const [
            customersCount,
            ownersCount,
            driversCount,
            vehiclesCount,
            tripsCount
        ] = await Promise.all([
            UserModel.countByRole('customer'),
            UserModel.countByRole('owner'),
            UserModel.countByRole('driver'),
            VehicleModel.count(),
            TripModel.count()
        ]);

        res.status(200).json({
            totalCustomers: customersCount,
            totalOwners: ownersCount,
            totalDrivers: driversCount,
            totalVehicles: vehiclesCount,
            totalTrips: tripsCount
        });

    } catch (err) {
        console.error('Unexpected error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = {
    getAnalytics
};
