import {
    getDeveloperProjects,
    updateDeveloperProject
} from '../models/projectModel.js';

const allowedStatuses = [
    'in_progress',
    'completed'
];

function validId(id) {
    return typeof id === 'string' &&
        /^\d+$/.test(id) &&
        Number(id) > 0 &&
        Number(id) <= 2147483647;
}

export async function showDeveloperProjects(req, res, next) {
    try {
        const developerId = req.session.user.user_id;

        const projects = await getDeveloperProjects(developerId);

        res.render('developer-projects', { projects });

    } catch (error) {
        next(error);
    }
}

export async function updateProjectStatus(req, res, next) {
    try {
        const { status, notes } = req.body ?? {};

        if (!validId(req.params.id)) {
            return res.status(400).send('Invalid project ID');
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).send('Invalid project status');
        }

        if (typeof notes !== 'string' ||
            notes.trim().length > 5000) {
            return res.status(400).send('Invalid project notes');
        }

        const developerId = req.session.user.user_id;

        const project = await updateDeveloperProject(
            req.params.id,
            developerId,
            status,
            notes.trim() || 'Project updated by developer'
        );

        if (!project) {
            return res.status(403).send(
                'Project unavailable or invalid status transition'
            );
        }

        res.redirect('/developer/projects');

    } catch (error) {
        next(error);
    }
}