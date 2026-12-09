export function verifyOrigin(req, res, next) {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
    }

    const expectedOrigin = process.env.APP_ORIGIN
        || 'http://localhost:3000';

    const origin = req.get('origin');
    const referer = req.get('referer');

    try {
        const requestOrigin = origin
            || (referer ? new URL(referer).origin : null);

        if (requestOrigin !== expectedOrigin) {
            return res.status(403).render('error', {
                status: 403,
                message: 'Request not allowed.'
            });
        }

        next();

    } catch (error) {
        next(error);
    }
}