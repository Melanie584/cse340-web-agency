import { getUserById } from '../models/userModel.js';

export async function requireLogin(req, res, next) {
    try {
        if (!req.session.user) {
            return res.redirect('/login/register');
        }

        const user = await getUserById(
            req.session.user.user_id
        );

        if (!user) {
            return req.session.destroy((error) => {
                if (error) {
                    return next(error);
                }

                res.clearCookie('connect.sid');
                return res.redirect('/login/register');
            });
        }

        req.session.user = user;
        res.locals.currentUser = user;

        next();

    } catch (error) {
        next(error);
    }
}

export function requireRole(...allowedRoles) {
    return (req, res, next) => {

        if (!req.session?.user) {
            return res.redirect('/login/register');
        }

        if (!allowedRoles.includes(req.session.user.role)) {
            return res.status(403).send('Access denied');
        }

        next();
    };
}