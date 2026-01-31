const TripModel = require('../models/trip.model');
const VehicleModel = require('../models/vehicle.model');

const createTrip = async (req, res) => {
    try {
        const { customer_id, vehicle_id, start_date, location, distance_km, passengers } = req.body;

        if (!customer_id || !vehicle_id || !start_date || !location || !distance_km || !passengers) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        const vehicle = await VehicleModel.findById(vehicle_id);

        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        if (!vehicle.isAvailable) {
            return res.status(400).json({ message: 'Vehicle is not available.' });
        }

        if (passengers > vehicle.allowed_passengers) {
            return res.status(400).json({ message: `Passengers exceed vehicle capacity of ${vehicle.allowed_passengers}.` });
        }

        const newTrip = await TripModel.create({
            customer_id,
            vehicle_id,
            start_date,
            location,
            distance_km,
            passengers,
            isCompleted: false
        });

        await VehicleModel.update(vehicle_id, { isAvailable: false });

        res.status(201).json({ message: 'Trip created successfully', trip: newTrip });

    } catch (err) {
        console.error('Unexpected error:', err);
        if (err.code === 'PGRST116') {
            return res.status(404).json({ message: 'Vehicle not found (or other DB error).' });
        }
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const getTrip = async (req, res) => {
    try {
        const { tripId } = req.params;
        const trip = await TripModel.findById(tripId);
        res.status(200).json({ trip });
    } catch (err) {
        if (err.code === 'PGRST116') {
            return res.status(404).json({ message: 'Trip not found.' });
        }
        console.error('Error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const updateTrip = async (req, res) => {
    try {
        const { tripId } = req.params;
        const updates = req.body;

        const updatedTrip = await TripModel.update(tripId, updates);
        res.status(200).json({ message: 'Trip updated', trip: updatedTrip });
    } catch (err) {
        console.error('Error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const deleteTrip = async (req, res) => {
    try {
        const { tripId } = req.params;

        const trip = await TripModel.findById(tripId);

        await TripModel.delete(tripId);

        if (!trip.isCompleted) {
            await VehicleModel.update(trip.vehicle_id, { isAvailable: true });
        }

        res.status(200).json({ message: 'Trip deleted successfully' });
    } catch (err) {
        if (err.code === 'PGRST116') {
            return res.status(404).json({ message: 'Trip not found.' });
        }
        console.error('Error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const endTrip = async (req, res) => {
    try {
        const { tripId } = req.params;

        const trip = await TripModel.findById(tripId);

        if (trip.isCompleted) {
            return res.status(400).json({ message: 'Trip is already completed.' });
        }

        const vehicle = await VehicleModel.findById(trip.vehicle_id);

        const tripCost = trip.distance_km * vehicle.rate_per_km;

        const updatedTrip = await TripModel.update(tripId, {
            isCompleted: true,
            tripCost: tripCost,
            end_date: new Date().toISOString()
        });

        await VehicleModel.update(trip.vehicle_id, { isAvailable: true });

        res.status(200).json({
            message: 'Trip ended successfully',
            trip: updatedTrip,
            cost: tripCost
        });

    } catch (err) {
        console.error('Unexpected error:', err);
        if (err.code === 'PGRST116') {
            return res.status(404).json({ message: 'Resource not found.' });
        }
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = {
    createTrip,
    getTrip,
    updateTrip,
    deleteTrip,
    endTrip
};
