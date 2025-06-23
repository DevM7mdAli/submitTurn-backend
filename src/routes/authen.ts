import {Router} from "express";
import { registerUser, loginUser } from "../controller/authenControl";


const router: Router = Router();

//sign-in
router.post("/login", loginUser);
//sign-up
router.post("/register", registerUser);


export default router
