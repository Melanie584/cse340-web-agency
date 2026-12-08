import {
    getAllServices,
    getServiceById,
    createService,
    updateService,
    deleteService
} from '../models/serviceModel.js';

function validateService(body) {
    const { service_name, description, price } = body ?? {};

    return (
        typeof service_name === 'string' &&
        service_name.trim().length > 0 &&
        service_name.trim().length <= 100 &&
        typeof description === 'string' &&
        description.trim().length > 0 &&
        description.trim().length <= 5000 &&
        typeof price === 'string' &&
        /^\d{1,8}(\.\d{1,2})?$/.test(price.trim())
    );
}

function validId(id) {
    return /^\d+$/.test(id) &&
        Number(id) > 0 &&
        Number(id) <= 2147483647;
}

export async function showManageServices(req, res, next) {
    try {
        const services = await getAllServices();
        res.render('manage-services', { services });
    } catch (error) {
        next(error);
    }
}

export async function addService(req, res, next) {
    try {
        if (!validateService(req.body)) {
            return res.status(400).send('Invalid service information');
        }

        const { service_name, description, price } = req.body;

        await createService(
            service_name.trim(),
            description.trim(),
            price.trim()
        );

        res.redirect('/admin/services');
    } catch (error) {
        next(error);
    }
}

export async function showEditService(req, res, next) {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).send('Invalid service ID');
        }

        const service = await getServiceById(req.params.id);

        if (!service) {
            return res.status(404).send('Service not found');
        }

        res.render('edit-service', { service });
    } catch (error) {
        next(error);
    }
}

export async function editService(req, res, next) {
    try {
        if (!validId(req.params.id) || !validateService(req.body)) {
            return res.status(400).send('Invalid service information');
        }

        const { service_name, description, price } = req.body;

        const service = await updateService(
            req.params.id,
            service_name.trim(),
            description.trim(),
            price.trim()
        );

        if (!service) {
            return res.status(404).send('Service not found');
        }

        res.redirect('/admin/services');
    } catch (error) {
        next(error);
    }
}

export async function removeService(req, res, next) {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).send('Invalid service ID');
        }

        const service = await deleteService(req.params.id);

        if (!service) {
            return res.status(404).send('Service not found');
        }

        res.redirect('/admin/services');
    } catch (error) {
        next(error);
    }
}