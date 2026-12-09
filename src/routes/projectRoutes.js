import express from 'express';

import {
    showClientProjects,
    submitProject,
    showEditProject,
    editProject,
    removeProject, 
    showProjectHistory
} from '../controllers/projectController.js';

import {
    requireLogin,
    requireRole
} from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(requireLogin, requireRole('client'));

router.get('/', showClientProjects);
router.post('/add', submitProject);
router.get('/:id/edit', showEditProject);
router.post('/:id/edit', editProject);
router.post('/:id/delete', removeProject);
router.get('/:id/history', showProjectHistory);

export default router;