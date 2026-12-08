import express from 'express';

import {
    showAdminProjects,
    showManageProject,
    manageProject
} from '../controllers/adminProjectController.js';

import {
    requireLogin,
    requireRole
} from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(requireLogin, requireRole('admin'));

router.get('/', showAdminProjects);
router.get('/:id/manage', showManageProject);
router.post('/:id/manage', manageProject);

export default router;