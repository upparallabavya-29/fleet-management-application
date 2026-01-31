const UserModel = require('../models/user.model');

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
        const existingUser = await UserModel.findByEmail(email);

        if (existingUser) {
            return res.status(400).json({ message: 'Email already exists.' });
        }

        // 3. Create User
        const newUser = await UserModel.create({ name, email, password, role });

        res.status(201).json({ message: 'User signed up successfully', user: newUser });

    } catch (err) {
        console.error('Unexpected error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = {
    signUp
};
