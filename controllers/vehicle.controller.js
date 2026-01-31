const supabase = require('../config/supabase');

const addVehicle = async (req, res) => {
    try {
        const { name, registration_number, allowed_passengers, rate_per_km, owner_id } = req.body;

        if (!name || !registration_number || !allowed_passengers || !rate_per_km || !owner_id) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        // 1. Verify Owner matches owner_id and has role 'owner'
        const { data: user, error: userError } = await supabase
            .from('users')
            .select('role')
            .eq('id', owner_id)
            .single();

        if (userError || !user) {
            return res.status(404).json({ message: 'Owner not found.' });
        }

        if (user.role !== 'owner') {
            return res.status(403).json({ message: 'Only owners can create vehicles.' });
        }

        // 2. Create Vehicle
        const { data: newVehicle, error: createError } = await supabase
            .from('vehicles')
            .insert([
                {
                    name,
                    registration_number,
                    allowed_passengers,
                    rate_per_km,
                    owner_id,
                    isAvailable: true // Default
                }
            ])
            .select();

        if (createError) {
            console.error('Error creating vehicle:', createError);
            if (createError.code === '23505') { // Unique violation
                return res.status(400).json({ message: 'Registration number already exists.' });
            }
            return res.status(500).json({ message: 'Failed to create vehicle.' });
        }

        res.status(201).json({ message: 'Vehicle added successfully', vehicle: newVehicle[0] });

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
        const { data: vehicle, error: vehicleError } = await supabase
            .from('vehicles')
            .select('owner_id')
            .eq('id', vehicleId)
            .single();

        if (vehicleError || !vehicle) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        if (vehicle.owner_id !== owner_id) {
            return res.status(403).json({ message: 'You are not the owner of this vehicle.' });
        }

        // 2. Verify Driver exists and has role 'driver'
        const { data: driver, error: driverError } = await supabase
            .from('users')
            .select('role')
            .eq('id', driver_id)
            .single();

        if (driverError || !driver) {
            return res.status(404).json({ message: 'Driver not found.' });
        }

        if (driver.role !== 'driver') {
            return res.status(400).json({ message: 'Selected user is not a driver.' });
        }

        // 3. Update Vehicle
        const { data: updatedVehicle, error: updateError } = await supabase
            .from('vehicles')
            .update({ driver_id })
            .eq('id', vehicleId)
            .select();

        if (updateError) {
            console.error('Error assigning driver:', updateError);
            return res.status(500).json({ message: 'Failed to assign driver.' });
        }

        res.status(200).json({ message: 'Driver assigned successfully', vehicle: updatedVehicle[0] });

    } catch (err) {
        console.error('Unexpected error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const getVehicle = async (req, res) => {
    try {
        const { vehicleId } = req.params;

        const { data: vehicle, error } = await supabase
            .from('vehicles')
            .select('*')
            .eq('id', vehicleId)
            .single();

        if (error) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        res.status(200).json({ vehicle });

    } catch (err) {
        console.error('Unexpected error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = {
    addVehicle,
    assignDriver,
    getVehicle
};
