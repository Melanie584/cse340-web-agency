import express from 'express';
import { registerUser, loginUser, showDashboard, logoutUser } from '../controllers/userController.js';
import { requireLogin, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/dashboard', requireLogin, showDashboard);
router.post('/logout', requireLogin, logoutUser);

router.get('/admin', requireLogin, requireRole('admin'), (req, res) => {
    res.send('Welcome to the Admin Dashboard!');
});

export default router;
