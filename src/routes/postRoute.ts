import {Router} from "express";
import {
    createPost,
    getPosts,
    getCompanyPosts,
    updatePost,
    deletePost,
    getPostWithApplicants,
 } from "../controller/postController";
import { authUser,checkRole} from "../middleware/auth.middleware";

const router: Router = Router();




//anyone can view posts
router.get("/student",authUser, getPosts);



//COMPANY THINGS
router.get('/specific/:id',authUser, checkRole('company'),getPostWithApplicants);
router.get("/display", authUser, checkRole('company'), getCompanyPosts);
router.post("/create", authUser, checkRole('company'), createPost);
router.patch("/:id", authUser, checkRole('company'), updatePost); //patch later 
router.delete("/:id", authUser, checkRole('company'), deletePost);

export default router;