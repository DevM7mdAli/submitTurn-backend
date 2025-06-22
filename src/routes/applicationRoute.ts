// Example of a student-only route
// e.g. in a file like 'src/routes/applicationRoute.ts'

import { Router } from "express";
import { authUser, checkRole } from "../middleware/auth.middleware";
import { applyForJob } from "../controller/applicantController";

const router = Router();

// Only a logged-in user with the 'student' role can apply for a job.
router.post('/posts/:id/apply', authUser, checkRole(['student']), applyForJob);

export default router;