const supabase = require('../config/supabase');

const createTrip = async (req, res) => {
    try {
        const { customer_id, vehicle_id, start_date, location, distance_km, passengers } = req.body;

        // Validation
        if (!customer_id || !vehicle_id || !start_date || !location || !distance_km || !passengers) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        // 1. Check Vehicle Availability and Capacity
        const { data: vehicle, error: vehicleError } = await supabase
            .from('vehicles')
            .select('isAvailable, allowed_passengers')
            .eq('id', vehicle_id)
            .single();

        if (vehicleError || !vehicle) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        if (!vehicle.isAvailable) {
            return res.status(400).json({ message: 'Vehicle is not available.' });
        }

        if (passengers > vehicle.allowed_passengers) {
            return res.status(400).json({ message: `Passengers exceed vehicle capacity of ${vehicle.allowed_passengers}.` });
        }

        // 2. Create Trip
        const { data: newTrip, error: createError } = await supabase
            .from('trips')
            .insert([
                {
                    customer_id,
                    vehicle_id,
                    start_date,
                    location,
                    distance_km,
                    passengers,
                    isCompleted: false
                }
            ])
            .select();

        if (createError) {
            console.error('Error creating trip:', createError);
            return res.status(500).json({ message: 'Failed to create trip.' });
        }

        // 3. Update Vehicle Availability
        const { error: updateError } = await supabase
            .from('vehicles')
            .update({ isAvailable: false })
            .eq('id', vehicle_id);

        if (updateError) {
            console.error('Error updating vehicle availability:', updateError);
            // Ideally should rollback trip creation here
            return res.status(500).json({ message: 'Trip created but failed to update vehicle status.' });
        }

        res.status(201).json({ message: 'Trip created successfully', trip: newTrip[0] });

    } catch (err) {
        console.error('Unexpected error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const getTrip = async (req, res) => {
    try {
        const { tripId } = req.params;
        const { data: trip, error } = await supabase
            .from('trips')
            .select('*')
            .eq('id', tripId)
            .single();

        if (error) {
            return res.status(404).json({ message: 'Trip not found.' });
        }
        res.status(200).json({ trip });
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const updateTrip = async (req, res) => {
    try {
        const { tripId } = req.params;
        const updates = req.body;

        const { data: updatedTrip, error } = await supabase
            .from('trips')
            .update(updates)
            .eq('id', tripId)
            .select();

        if (error) {
            return res.status(500).json({ message: 'Failed to update trip.' });
        }
        res.status(200).json({ message: 'Trip updated', trip: updatedTrip[0] });
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const deleteTrip = async (req, res) => {
    try {
        const { tripId } = req.params;

        // Check trip status first to release vehicle if needed
        const { data: trip, error: fetchError } = await supabase
            .from('trips')
            .select('vehicle_id, isCompleted')
            .eq('id', tripId)
            .single();

        if (fetchError || !trip) {
            return res.status(404).json({ message: 'Trip not found.' });
        }

        // Delete trip
        const { error: deleteError } = await supabase
            .from('trips')
            .delete()
            .eq('id', tripId);

        if (deleteError) {
            return res.status(500).json({ message: 'Failed to delete trip.' });
        }

        // Release vehicle if trip was not completed
        if (!trip.isCompleted) {
            await supabase.from('vehicles').update({ isAvailable: true }).eq('id', trip.vehicle_id);
        }

        res.status(200).json({ message: 'Trip deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const endTrip = async (req, res) => {
    try {
        const { tripId } = req.params;

        // 1. Get Trip Details
        const { data: trip, error: tripError } = await supabase
            .from('trips')
            .select('*')
            .eq('id', tripId)
            .single();

        if (tripError || !trip) {
            return res.status(404).json({ message: 'Trip not found.' });
        }

        if (trip.isCompleted) {
            return res.status(400).json({ message: 'Trip is already completed.' });
        }

        // 2. Get Vehicle Details (Rate per km)
        const { data: vehicle, error: vehicleError } = await supabase
            .from('vehicles')
            .select('rate_per_km')
            .eq('id', trip.vehicle_id)
            .single();

        if (vehicleError || !vehicle) {
            return res.status(404).json({ message: 'Vehicle details not found.' });
        }

        // 3. Calculate Cost
        const tripCost = trip.distance_km * vehicle.rate_per_km;

        // 4. Update Trip
        const { data: updatedTrip, error: updateTripError } = await supabase
            .from('trips')
            .update({
                isCompleted: true,
                tripCost: tripCost,
                end_date: new Date().toISOString()
            })
            .eq('id', tripId)
            .select();

        if (updateTripError) {
            console.error('Error ending trip:', updateTripError);
            return res.status(500).json({ message: 'Failed to end trip.' });
        }

        // 5. Update Vehicle Availability
        await supabase
            .from('vehicles')
            .update({ isAvailable: true })
            .eq('id', trip.vehicle_id);

        res.status(200).json({
            message: 'Trip ended successfully',
            trip: updatedTrip[0],
            cost: tripCost
        });

    } catch (err) {
        console.error('Unexpected error:', err);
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
