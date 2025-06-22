import {Router, Request, Response} from "express";
import { createPost, getPosts,getCompanyPosts, updatePost, deletePost } from "../controller/postController";
import { authUser,checkRole } from "../middleware/auth.middleware";

const router: Router = Router();


//anyone can view posts
router.get("/student", getPosts);


router.get("/display", authUser, checkRole(['company']), getCompanyPosts);
router.post("/create", authUser, checkRole(['company']), createPost);
router.put("/:id", authUser, checkRole(['company']), updatePost);
router.delete("/:id", authUser, checkRole(['company']), deletePost);

export default router;