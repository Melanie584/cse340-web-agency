import express from 'express';

import {
    showManageServices,
    addService,
    showEditService,
    editService,
    removeService
} from '../controllers/serviceController.js';

import {
    requireLogin,
    requireRole
} from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(requireLogin, requireRole('admin'));

router.get('/', showManageServices);
router.post('/add', addService);
router.get('/:id/edit', showEditService);
router.post('/:id/edit', editService);
router.post('/:id/delete', removeService);

export default router;