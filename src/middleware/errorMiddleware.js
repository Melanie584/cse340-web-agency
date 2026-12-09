export function notFoundHandler(req, res, next) {
    res.status(404).render('error', {
        status: 404,
        message: 'The requested page could not be found.'
    });
}

export function errorHandler(error, req, res, next) {
    console.error(error);

    if (res.headersSent) {
        return next(error);
    }

    res.status(500).render('error', {
        status: 500,
        message: 'Something went wrong. Please try again later.'
    });
}