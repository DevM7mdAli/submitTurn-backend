import {Router, Request, Response} from "express";
import { createPost, getPosts, updatePost, deletePost } from "../controller/postController";

const router: Router = Router();

router.post("/", createPost);
router.get("/", getPosts);
router.put("/:id", updatePost);
router.delete("/:id", deletePost);

export default router;