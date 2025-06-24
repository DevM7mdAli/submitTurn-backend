import { Router } from "express";
import { authUser, checkRole } from "../middleware/auth.middleware";
import { applyForJob, getApplicantsForPost, updateApplicantStatus } from "../controller/applicantController";
import { upload } from "../middleware/upload.middleware";

const router = Router();

// Student applies for a job
router.post(
  '/posts/:id/apply',
  authUser,
  checkRole('student'),
  upload.single('file'), // 'cv' is the field name for the file
  applyForJob
);


// Company gets applicants for a post
router.get('/posts/:id/applicants', authUser, checkRole('company'), getApplicantsForPost);


// Company updates an applicant's status
router.patch('/applicants/:applicantId', authUser, checkRole('company'), updateApplicantStatus);

export default router;