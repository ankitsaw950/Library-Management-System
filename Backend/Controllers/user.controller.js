import ErrorHandler from "../middleware/errorMiddleware.js";
import { User } from "../models/user.model.js";
import { catchAsyncError } from "../middleware/catchAsyncError.js";
import bcrypt from "bcrypt";
import {v2 as cloudinary}  from "cloudinary";

export const getAllUsers = catchAsyncError(async(req,res,next)=>{
    const users = await User.find({accountVerified:true,role:"User"});

    res.status(200).json({
        success:true,
        users
    })
})

export const registerNewAdmin = catchAsyncError(async(req,res,next)=>{
    if(!req.files || Object.keys(req.files).length===0){
        return next(new ErrorHandler("Admin avatar is required",400))
    }

    const {name,email,password} = req.body;
    if(!name || !email || !password){
        return next(new ErrorHandler("Please enter all fields",400))
    }

    const isRegistered =  await User.findOne({email,accountVerified:true});
    if(isRegistered){
        return next(new ErrorHandler("User already exists",400))
    }

    if(password.length<8 || password.length>16){
        return next(new ErrorHandler("Password must be between 8 and 16 characters",400))
    }
    // console.log("Request body",req)
    // console.log(req.files)

    const {avatar} = req.files;

    const allowedFormats = ["image/png","image/jpeg","image/webp"];

    if(!allowedFormats.includes(avatar.mimetype)){
        return next(new ErrorHandler("Please upload an image file",400))
    }

    const hashedPassword = await bcrypt.hash(password,10);

    const cloudinaryResponse = await cloudinary.uploader.upload(avatar.tempFilePath,{
        folder:"LibraryManagementSystem"
    });

    // console.log("Cloudinary response : ",cloudinaryResponse)

    if(!cloudinaryResponse || cloudinaryResponse.error){
        console.error("Cloudinary error : ",cloudinaryResponse.error || "Unknown cloudinary error");
        return next(new ErrorHandler("Failed to uplaod avatar",500))
    }


    const admin = await User.create({
        name,
        email,
        password:hashedPassword,
        role:"Admin",
        accountVerified:true,
        avatar:{
            public_id:cloudinaryResponse.public_id,
            url:cloudinaryResponse.secure_url
        }
    })

    res.status(200).json({
        success:true,
        message:"Admin registered successfully",
        admin
    })

})