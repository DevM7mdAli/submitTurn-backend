import {Router, Request, Response} from "express";
import { createPost, getPosts, updatePost, deletePost } from "../controller/postController";
import { authUser,checkRole } from "../middleware/auth.middleware";

const router: Router = Router();


router.get("/", getPosts);
//anyone can view posts

router.post("/create", authUser, checkRole(['company']), createPost);
router.put("/:id", authUser, checkRole(['company']), updatePost);
router.delete("/:id", authUser, checkRole(['company']), deletePost);

export default router;