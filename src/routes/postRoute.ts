import {Router} from "express";
import {
    createPost,
    getPosts,
    getCompanyPosts,
    updatePost,
    deletePost,
    getPostById
 } from "../controller/postController";
import { authUser,checkRole} from "../middleware/auth.middleware";

const router: Router = Router();


//anyone can view posts
router.get("/student",authUser, getPosts);
router.get("/specific/:id", authUser, getPostById)



//COMPANY THINGS
router.get("/display", authUser, checkRole('company'), getCompanyPosts);
router.post("/create", authUser, checkRole('company'), createPost);
router.put("/:id", authUser, checkRole('company'), updatePost);
router.delete("/:id", authUser, checkRole('company'), deletePost);

export default router;