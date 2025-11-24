
import { User } from "../models/user.model.js";
import { catchAsyncError } from "./catchAsyncError.js";
import ErrorHandler from "./errorMiddleware.js";
import jwt from "jsonwebtoken";


export const isAuthenticated = catchAsyncError(async(req,res,next)=>{
const {token}  = req.cookies;
// console.log("Token : ",token)

if(!token){
    return next(new ErrorHandler("Login first to access this resource.",401));
}

const decoded = jwt.verify(token,process.env.JWT_SECRET);
// console.log("Middleware : ",decoded)
req.user = await User.findById(decoded.id);
next()


})



export const isAuthorized = (...roles)=>{
    return (req,res,next)=>{
        if(!roles.includes(req.user.role)){
                return next(new ErrorHandler("User with this role is not allowed to access this resource",400))
        }
        next()
    }
}