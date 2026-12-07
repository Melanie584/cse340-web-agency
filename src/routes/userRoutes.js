import express from 'express';
import { registerUser, loginUser, showDashboard } from '../controllers/userController.js';
import { requireLogin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/dashboard', requireLogin, showDashboard);

export default router;
