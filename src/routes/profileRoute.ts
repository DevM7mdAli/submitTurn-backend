import {Router} from "express";
import {getProfile,editProfile} from "../controller/profileController";
import { authUser } from "../middleware/auth.middleware";

const router: Router = Router();

router.get("/",authUser,getProfile);
router.patch("/edit",authUser,editProfile);



export default router;