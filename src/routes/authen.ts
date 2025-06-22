// authen HEREE
import {Router} from "express";
import { registerUser, loginUser } from "../controller/authenControl";


const router: Router = Router();

//router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/register", registerUser);

/*router.get("/" , (req:Request, res:Response) => {
    res.send({
        message: "you are at authen route"
    })
})*/

export default router
