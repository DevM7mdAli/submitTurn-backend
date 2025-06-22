import { Router } from "express";
import { createCompany } from "../controller/companyController";
import { authUser, checkRole } from "../middleware/auth.middleware";

const router = Router();

// Protect this route:
// 1. authUser ensures the user is logged in.
// 2. checkRole(['company']) ensures the user has the 'company' role.
router.post("/create", authUser, checkRole(['company']), createCompany);

export default router;