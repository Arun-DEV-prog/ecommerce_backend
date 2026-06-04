import { Router } from "express";
import { customerlogin, signup, refreshAccessToken, logout } from "../controllers/auth.controler";

const router=Router();

//customer signup and login
router.post('/signup', signup)
router.post('/login',customerlogin)
router.post('/refresh', refreshAccessToken)
router.post('/logout', logout)

export default router;