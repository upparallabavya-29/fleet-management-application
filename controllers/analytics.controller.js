const supabase = require('../config/supabase');

const getAnalytics = async (req, res) => {
    try {
        // Execute queries in parallel
        const [
            customers,
            owners,
            drivers,
            vehicles,
            trips
        ] = await Promise.all([
            supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'customer'),
            supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'owner'),
            supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'driver'),
            supabase.from('vehicles').select('*', { count: 'exact', head: true }),
            supabase.from('trips').select('*', { count: 'exact', head: true })
        ]);

        // Check for errors
        if (customers.error || owners.error || drivers.error || vehicles.error || trips.error) {
            console.error('Error fetching analytics');
            return res.status(500).json({ message: 'Failed to fetch analytics.' });
        }

        res.status(200).json({
            totalCustomers: customers.count,
            totalOwners: owners.count,
            totalDrivers: drivers.count,
            totalVehicles: vehicles.count,
            totalTrips: trips.count
        });

    } catch (err) {
        console.error('Unexpected error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = {
    getAnalytics
};
