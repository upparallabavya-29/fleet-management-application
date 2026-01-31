const supabase = require('../config/supabase');

class VehicleModel {
    static async create(vehicleData) {
        const { data, error } = await supabase
            .from('vehicles')
            .insert([vehicleData])
            .select();

        if (error) throw error;
        return data[0];
    }

    static async findById(id) {
        const { data, error } = await supabase
            .from('vehicles')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    }

    static async update(id, updates) {
        const { data, error } = await supabase
            .from('vehicles')
            .update(updates)
            .eq('id', id)
            .select();

        if (error) throw error;
        return data[0];
    }

    static async count() {
        const { count, error } = await supabase
            .from('vehicles')
            .select('*', { count: 'exact', head: true });

        if (error) throw error;
        return count;
    }
}

module.exports = VehicleModel;
