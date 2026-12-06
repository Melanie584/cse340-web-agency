import bcrypt from 'bcrypt';
import { createUser } from '../models/userModel.js';

export async function registerUser(req, res) {
    try {
        const password = req.body?.password;
        const fullname = req.body?.fullname;
        const email = req.body?.email;

        // Validate input types
        if (typeof fullname !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string') {
            return res.status(400).send('Invalid input');
        }

        // Clean user information
        const cleanName = fullname.trim();
        const cleanEmail = email.trim().toLowerCase();

        // Check required fields
        if (!password || !cleanName || !cleanEmail) {
            return res.status(400).send('All fields are required');
        }

        // Validate name length
        if (cleanName.length > 100) {
            return res.status(400).send('Name is too long');
        }

        // Validate email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
            cleanEmail.length > 255) {
            return res.status(400).send('Invalid email address');
        }

        // Validate password length
        if (password.length < 8) {
            return res.status(400).send('Password must be at least 8 characters');
        }

        if (Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).send('Password is too long');
        }

        // Hash password
        const passwordHashing = await bcrypt.hash(password, 12);

        // Create user in the database
        const user = await createUser(cleanName, cleanEmail, passwordHashing);

        return res.status(201).send('Registration successful!');

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).send('Email already registered');
        }

        console.error('Registration error:', error);
        return res.status(500).send('Something went wrong during registration');
    }
}
