import {
    getAllProjects,
    getProjectById,
    updateProjectManagement
} from '../models/projectModel.js';

import {
    getAllDevelopers
} from '../models/userModel.js';

const allowedStatuses = [
    'submitted',
    'under_review',
    'in_progress',
    'completed'
];

function validId(id) {
    return typeof id === 'string' &&
        /^\d+$/.test(id) &&
        Number(id) > 0 &&
        Number(id) <= 2147483647;
}

export async function showAdminProjects(req, res, next) {
    try {
        const projects = await getAllProjects();

        res.render('admin-projects', { projects });
    } catch (error) {
        next(error);
    }
}

export async function showManageProject(req, res, next) {
    try {
        if (!validId(req.params.id)) {
            return res.status(400).send('Invalid project ID');
        }

        const project = await getProjectById(req.params.id);

        if (!project) {
            return res.status(404).send('Project not found');
        }

        const developers = await getAllDevelopers();

        res.render('manage-project', {
            project,
            developers,
            allowedStatuses
        });
    } catch (error) {
        next(error);
    }
}

export async function manageProject(req, res, next) {
    try {
        const { developer_id, status, notes } = req.body ?? {};

        if (!validId(req.params.id)) {
            return res.status(400).send('Invalid project ID');
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).send('Invalid project status');
        }

        if (developer_id !== '' && !validId(developer_id)) {
            return res.status(400).send('Invalid developer ID');
        }

        if (typeof notes !== 'string' ||
            notes.trim().length > 5000) {
            return res.status(400).send('Invalid project notes');
        }

        const developerId = developer_id === ''
            ? null
            : developer_id;

        if (developerId === null &&
            ['in_progress', 'completed'].includes(status)) {
            return res.status(400).send(
                'Assign a developer before selecting this status'
            );
        }

        const adminId = req.session.user.user_id;

        const project = await updateProjectManagement(
            req.params.id,
            developerId,
            status,
            adminId,
            notes.trim() || 'Project updated by administrator'
        );

        if (!project) {
            return res.status(400).send(
                'Project not found or invalid developer'
            );
        }

        res.redirect('/admin/projects');

    } catch (error) {
        next(error);
    }
}