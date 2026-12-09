import express from 'express';
import homeRoutes from './src/routes/homeRoutes.js';
import userRoutes from './src/routes/userRoutes.js';
import 'dotenv/config';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import pool from './src/models/db.js';
import serviceRoutes from './src/routes/serviceRoutes.js';
import projectRoutes from './src/routes/projectRoutes.js';
import adminProjectRoutes from './src/routes/adminProjectRoutes.js';
import developerProjectRoutes from './src/routes/developerProjectRoutes.js';
import adminUserRoutes from './src/routes/adminUserRoutes.js';
import {
    notFoundHandler,
    errorHandler
} from './src/middleware/errorMiddleware.js';
import { verifyOrigin } from './src/middleware/securityMiddleware.js';

const app = express();
const PgSession = connectPgSimple(session);
const PORT = process.env.PORT || 3000;

// Configure EJS as our template engine
app.set('view engine', 'ejs');
app.set('views', './src/views');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true}));

if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.use(session({
    store: new PgSession({
        pool: pool,
        createTableIfMissing: true
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000
    }
}));

app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    next();
});

app.use(verifyOrigin);

// Use homepage routes
app.use('/', homeRoutes);
app.use('/', userRoutes);
app.use('/admin/services', serviceRoutes);
app.use('/projects', projectRoutes);
app.use('/admin/projects', adminProjectRoutes);
app.use('/developer/projects', developerProjectRoutes);
app.use('/admin/users', adminUserRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

// Start the server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
