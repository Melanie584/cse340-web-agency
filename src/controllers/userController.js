import bcrypt from 'bcrypt';
import { createUser, findUserByEmail } from '../models/userModel.js';
import { getAdminStats } from '../models/dashboardModel.js';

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

export async function loginUser(req, res) {
    try {
        const email = req.body?.email;
        const password = req.body?.password;

        // Validate input
        if (typeof email !== 'string' ||
            typeof password !== 'string') {
            return res.status(400).send('Invalid input');
        }

        const cleanEmail = email.trim().toLowerCase();

        if (!cleanEmail || !password) {
            return res.status(400).send('All fields are required');
        }

        // Find the user in the database
        const user = await findUserByEmail(cleanEmail);

        if (!user) {
            return res.status(401).send('Invalid email or password');
        }

        // Verify the password
        const passwordMatch = await bcrypt.compare(
            password, user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).send('Invalid email or password');
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).send('Session error');
            }

            req.session.user = {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            };

            req.session.save((error) => {
                if (error) {
                    return res.status(500).send('Session error');
                }

                return res.redirect('/dashboard');
            });
        });

    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).send('Something went wrong during login');
    }
}

export async function showDashboard(req, res, next) {
    try {
        const user = req.session.user;

        let stats = null;

        if (user.role === 'admin') {
            stats = await getAdminStats();
        }

        res.render('dashboard', {
            user,
            stats
        });

    } catch (error) {
        next(error);
    }
}

export function logoutUser(req, res) {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).send('Logout failed');
        }

        res.clearCookie('connect.sid');
        return res.redirect('/login/register');
    });
}
