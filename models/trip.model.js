const supabase = require('../config/supabase');

class TripModel {
    static async create(tripData) {
        const { data, error } = await supabase
            .from('trips')
            .insert([tripData])
            .select();

        if (error) throw error;
        return data[0];
    }

    static async findById(id) {
        const { data, error } = await supabase
            .from('trips')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    }

    static async update(id, updates) {
        const { data, error } = await supabase
            .from('trips')
            .update(updates)
            .eq('id', id)
            .select();

        if (error) throw error;
        return data[0];
    }

    static async delete(id) {
        const { error } = await supabase
            .from('trips')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return true;
    }

    static async count() {
        const { count, error } = await supabase
            .from('trips')
            .select('*', { count: 'exact', head: true });

        if (error) throw error;
        return count;
    }
}

module.exports = TripModel;
