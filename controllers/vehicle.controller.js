const VehicleModel = require('../models/vehicle.model');
const UserModel = require('../models/user.model');

const addVehicle = async (req, res) => {
    try {
        const { name, registration_number, allowed_passengers, rate_per_km, owner_id } = req.body;

        if (!name || !registration_number || !allowed_passengers || !rate_per_km || !owner_id) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        // 1. Verify Owner matches owner_id and has role 'owner'
        const user = await UserModel.findById(owner_id);

        if (!user) {
            return res.status(404).json({ message: 'Owner not found.' });
        }

        if (user.role !== 'owner') {
            return res.status(403).json({ message: 'Only owners can create vehicles.' });
        }

        // 2. Create Vehicle
        try {
            const newVehicle = await VehicleModel.create({
                name,
                registration_number,
                allowed_passengers,
                rate_per_km,
                owner_id,
                isAvailable: true
            });
            res.status(201).json({ message: 'Vehicle added successfully', vehicle: newVehicle });
        } catch (createError) {
            console.error('Error creating vehicle:', createError);
            if (createError.code === '23505') { // Unique violation
                return res.status(400).json({ message: 'Registration number already exists.' });
            }
            throw createError;
        }

    } catch (err) {
        console.error('Unexpected error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const assignDriver = async (req, res) => {
    try {
        const { vehicleId } = req.params;
        const { driver_id, owner_id } = req.body;

        if (!driver_id || !owner_id) {
            return res.status(400).json({ message: 'driver_id and owner_id are required.' });
        }

        // 1. Verify Vehicle exists and belongs to owner
        const vehicle = await VehicleModel.findById(vehicleId);

        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        if (vehicle.owner_id !== owner_id) {
            return res.status(403).json({ message: 'You are not the owner of this vehicle.' });
        }

        // 2. Verify Driver exists and has role 'driver'
        const driver = await UserModel.findById(driver_id);

        if (!driver) {
            return res.status(404).json({ message: 'Driver not found.' });
        }

        if (driver.role !== 'driver') {
            return res.status(400).json({ message: 'Selected user is not a driver.' });
        }

        // 3. Update Vehicle
        const updatedVehicle = await VehicleModel.update(vehicleId, { driver_id });

        res.status(200).json({ message: 'Driver assigned successfully', vehicle: updatedVehicle });

    } catch (err) {
        console.error('Unexpected error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const getVehicle = async (req, res) => {
    try {
        const { vehicleId } = req.params;

        const vehicle = await VehicleModel.findById(vehicleId);

        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        res.status(200).json({ vehicle });

    } catch (err) {
        console.error('Unexpected error:', err);
        if (err.code === 'PGRST116') {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = {
    addVehicle,
    assignDriver,
    getVehicle
};
