import { Router } from "express";
import { getImageByTitle, getImageById, getImageByCategory } from "../controllers/image.controller.js";
import { verifyJwt } from "../middlewares/auth.Middleware.js";


const router = Router();

router.route("/getImageByTitle").get(verifyJwt, getImageByTitle);
router.route("/getImageById/:id").get(verifyJwt, getImageById);
router.route("/getImageByCategory").get(verifyJwt, getImageByCategory);

export default router;