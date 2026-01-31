const supabase = require('../config/supabase');

const signUp = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // 1. Validation
        if (!name || !email || !password || !role) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        const validRoles = ['customer', 'owner', 'driver'];
        if (!validRoles.includes(role)) {
            return res.status(400).json({ message: 'Invalid role. Must be customer, owner, or driver.' });
        }

        // 2. Check if email already exists
        const { data: existingUser, error: checkError } = await supabase
            .from('users')
            .select('email')
            .eq('email', email)
            .single();

        if (checkError && checkError.code !== 'PGRST116') { // PGRST116 is 'not found' which is good here
            console.error('Error checking user:', checkError);
            return res.status(500).json({ message: 'Internal Server Error' });
        }

        if (existingUser) {
            return res.status(400).json({ message: 'Email already exists.' });
        }

        // 3. Create User
        const { data: newUser, error: createError } = await supabase
            .from('users')
            .insert([
                { name, email, password, role } // Storing raw password as per requirement
            ])
            .select();

        if (createError) {
            console.error('Error creating user:', createError);
            return res.status(500).json({ message: 'Failed to create user.' });
        }

        res.status(201).json({ message: 'User signed up successfully', user: newUser[0] });

    } catch (err) {
        console.error('Unexpected error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = {
    signUp
};
