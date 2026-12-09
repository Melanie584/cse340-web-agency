import express from 'express';

import {
    showDeveloperProjects,
    updateProjectStatus
} from '../controllers/developerProjectController.js';

import {
    requireLogin,
    requireRole
} from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(requireLogin, requireRole('developer'));

router.get('/', showDeveloperProjects);
router.post('/:id/status', updateProjectStatus);

export default router;