import express from "express"
import { isAuthenticated, isAuthorized } from "../middleware/authMiddleware.js";
import {register,verifyOtp,login,logout,getUser,forgotPassword,resetPassword,updatePassword} from "../Controllers/auth.controller.js"


const router = express.Router();

router.post("/register",register)
router.post("/verify-otp",verifyOtp)
router.post("/login",login)
router.get("/logout",isAuthenticated,logout)
router.get("/getUser",isAuthenticated,getUser)
router.post("/password/forgot",forgotPassword)
router.put("/password/reset/:token",resetPassword)
router.put("/password/update",isAuthenticated,updatePassword)




export default router;