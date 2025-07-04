import { Router } from 'express';
import { getCompanyStats, getStudentStats } from '../controller/dashboardController';
import { authUser, checkRole } from '../middleware/auth.middleware';

const router = Router();

router.get('/company', authUser, checkRole("company"), getCompanyStats);
router.get('/student', authUser, checkRole("student"), getStudentStats);

export default router;
