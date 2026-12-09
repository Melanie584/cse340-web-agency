import {
    createProjectRequest,
    getClientProjects,
    getClientProjectById,
    updateProjectRequest,
    deleteProjectRequest, 
    getProjectHistory
} from '../models/projectModel.js';

import {
    getAllServices,
    getServiceById
} from '../models/serviceModel.js';

function validId(id) {
    return typeof id === 'string' &&
        /^\d+$/.test(id) &&
        Number(id) > 0 &&
        Number(id) <= 2147483647;
}

function validateProject(body) {
    const { service_id, project_name, description } = body ?? {};

    return (
        validId(service_id) &&
        typeof project_name === 'string' &&
        project_name.trim().length > 0 &&
        project_name.trim().length <= 150 &&
        typeof description === 'string' &&
        description.trim().length > 0 &&
        description.trim().length <= 5000
    );
}

export async function showClientProjects(req, res, next) {
    try {
        const clientId = req.session.user.user_id;
        const projects = await getClientProjects(clientId);
        const services = await getAllServices();

        res.render('client-projects', { projects, services });
    } catch (error) {
        next(error);
    }
}

export async function submitProject(req, res, next) {
    try {
        if (!validateProject(req.body)) {
            return res.status(400).send('Invalid project information');
        }

        const { service_id, project_name, description } = req.body;
        const clientId = req.session.user.user_id;

        const service = await getServiceById(service_id);

        if (!service) {
            return res.status(400).send('Invalid service');
        }

        await createProjectRequest(
            clientId,
            service_id,
            project_name.trim(),
            description.trim()
        );

        res.redirect('/projects');
    } catch (error) {
        next(error);
    }
}

export async function showEditProject(req, res, next) {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).send('Invalid project ID');
        }

        const clientId = req.session.user.user_id;

        const project = await getClientProjectById(
            req.params.id, clientId
        );

        if (!project) {
            return res.status(404).send('Project not found');
        }

        if (project.status !== 'submitted') {
            return res.status(403).send('Project cannot be edited');
        }

        const services = await getAllServices();

        res.render('edit-project', { project, services });
    } catch (error) {
        next(error);
    }
}

export async function editProject(req, res, next) {
    try {
        if (!validId(req.params.id) || !validateProject(req.body)) {
            return res.status(400).send('Invalid project information');
        }

        const clientId = req.session.user.user_id;
        const { service_id, project_name, description } = req.body;

        const service = await getServiceById(service_id);

        if (!service) {
            return res.status(400).send('Invalid service');
        }

        const project = await updateProjectRequest(
            req.params.id,
            clientId,
            service_id,
            project_name.trim(),
            description.trim()
        );

        if (!project) {
            return res.status(404).send('Project unavailable for editing');
        }

        res.redirect('/projects');
    } catch (error) {
        next(error);
    }
}

export async function removeProject(req, res, next) {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).send('Invalid project ID');
        }

        const clientId = req.session.user.user_id;

        const project = await deleteProjectRequest(
            req.params.id, clientId
        );

        if (!project) {
            return res.status(404).send('Project unavailable for deletion');
        }

        res.redirect('/projects');
    } catch (error) {
        next(error);
    }
}

export async function showProjectHistory(req, res, next) {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).send('Invalid project ID');
        }

        const clientId = req.session.user.user_id;

        const project = await getClientProjectById(
            req.params.id,
            clientId
        );

        if (!project) {
            return res.status(404).send('Project not found');
        }

        const history = await getProjectHistory(
            req.params.id,
            clientId
        );

        res.render('project-history', {
            project,
            history
        });

    } catch (error) {
        next(error);
    }
}