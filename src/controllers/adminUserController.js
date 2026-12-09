import {
    getAllUsers,
    updateUserRole
} from '../models/userModel.js';

const allowedRoles = ['client', 'developer', 'admin'];

export async function showManageUsers(req, res, next) {
    try {
        const users = await getAllUsers();

        res.render('manage-users', {
            users,
            allowedRoles,
            currentUser: req.session.user
        });

    } catch (error) {
        next(error);
    }
}

export async function changeUserRole(req, res, next) {
    try {
        const userId = req.params.id;
        const role = req.body?.role;
        const adminId = req.session.user.user_id;

        if (!/^\d+$/.test(userId) ||
            Number(userId) <= 0 ||
            Number(userId) > 2147483647) {
            return res.status(400).send('Invalid user ID');
        }

        if (!allowedRoles.includes(role)) {
            return res.status(400).send('Invalid account role');
        }

        if (Number(userId) === adminId) {
            return res.status(403).send(
                'You cannot change your own role'
            );
        }

        const user = await updateUserRole(
            userId,
            role,
            adminId
        );

        if (!user) {
            return res.status(400).send(
                'User not found or associated with existing projects'
            );
        }

        res.redirect('/admin/users');

    } catch (error) {
        next(error);
    }
}