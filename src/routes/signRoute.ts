import {Router} from "express";
import { registerUser, loginUser } from "../controller/signController";
import { upload } from "../middleware/upload.middleware";

const router: Router = Router();

//sign-in
router.post("/login", loginUser);
//sign-up
router.post(
    "/register",
    upload.fields([{name: 'picture'},{name: 'companyLogo'}]),
    registerUser);


export default router
