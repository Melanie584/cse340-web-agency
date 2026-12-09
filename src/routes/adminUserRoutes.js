import express from 'express';

import {
    showManageUsers,
    changeUserRole
} from '../controllers/adminUserController.js';

import {
    requireLogin,
    requireRole
} from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(requireLogin, requireRole('admin'));

router.get('/', showManageUsers);
router.post('/:id/role', changeUserRole);

export default router;