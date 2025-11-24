import ErrorHandler from "../middleware/errorMiddleware.js";
import { User } from "../models/user.model.js";
import { catchAsyncError } from "../middleware/catchAsyncError.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { sendVerificationCode } from "../utils/sendVerificationCode.js";
import { sendToken } from "../utils/sendToken.js";
import { sendEmail } from "../utils/sendEmail.js";
import { generateForgotPasswordEmailTemplate } from "../utils/emailTemplate.js";


export const register = catchAsyncError(async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    console.log(req.body);
    if (!name || !email || !password) {
      return next(new ErrorHandler("Please enter all fields.", 400));
    }
  
    const isRegistered = await User.findOne({ email, accountVerified: true });
    

    if (isRegistered) {
      return next(new ErrorHandler("User Already exits.", 400));
    }

   
    const registrationAttemptsByUser = await User.find({
      email,
      accountVerified: false,
    });
    // console.log("Hello2")

    if (registrationAttemptsByUser.length >= 5) {
      return next(
        new ErrorHandler(
          "You have exceeded the number of registration attempts.Please contact support",
          400
        )
      );
    }

    if (password.length < 8 || password.length > 16) {
      return next(
        new ErrorHandler("Password must be between 8 and 16 characters.", 400)
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const verificationCode = await user.generateVerificationCode();

    await user.save();

    sendVerificationCode(verificationCode, email, res);
  } catch (error) {
    next(error);
  }
});

// This control is used to verify the OTP sent to the user's email address.
// 1. Get the email and otp from the request body.
// 2. Check if the email and otp are present in the      request body. If not, return an error message.
// 3. Find the user with the email and accountVerified: false.
// 4. If the user is not found, return an error message.
// 5. If there are multiple entries for the user, get the latest entry.
// 6. Check if the otp entered by the user matches the otp in the database.
// 7. If the otp does not match, return an error message.
// 8. Get the current time and the expiry time of the otp.
// 9. Check if the current time is greater than the expiry time of the otp.
// 10. If the otp has expired, return an error message.
// 11. Set the accountVerified to true, verificationCode to null, and verificationCodeExpire to null.
// 12. Save the user.
// 13. Send the token to the user.
// 14. Handle any errors that occur during the process.

export const verifyOtp = catchAsyncError(async (req, res, next) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return next(new ErrorHandler("Please enter all fields", 400));
  }

  try {
    const userAllEntries = await User.find({
      email,
      accountVerified: false,
    }).sort({ createdAt: -1 });

    // Created:-1 se descending order me sort karega  Aur last wala entry dega

    if (!userAllEntries) {
      return next(new ErrorHandler("User not found", 404));
    }

    let user;

    if (userAllEntries.length > 1) {
      user = userAllEntries[0];
      await User.deleteMany({
        _id: { $ne: user._id },
        email,
        accountVerified: false,
      });
    } else {
      user = userAllEntries[0];
    }

    if (user.verificationCode !== Number(otp)) {
      return next(new ErrorHandler("Invalid OTP", 404));
    }

    const currentTime = Date.now();
    const verificationCodeExpire = new Date(
      user.verificationCodeExpire
    ).getTime();

    if (currentTime > verificationCodeExpire) {
      return next(new ErrorHandler("OTP has expired", 400));
    }

    user.accountVerified = true;
    user.verificationCode = null;
    user.verificationCodeExpire = null;
    // await user.save({validateBeforeSave:false});
    await user.save({ validateModifiedOnly: true });

    sendToken(user, 200, "Account verified", res);
  } catch (error) {
    return next(new ErrorHandler("Invalid server error", 500));
  }
});

// This control is used to handle the login of the user.
// 1. Get the email and password from the request body.
// 2. Check if the email and password are present in the request body. If not, return an error message.
// 3. Find the user with the email and accountVerified: true.
// 4. If the user is not found, return an error message.
// 5. Compare the password entered by the user with the password in the database.
// 6. If the passwords do not match, return an error message.
// 7. Send the token to the user.
// 8. Handle any errors that occur during the process.

export const login = catchAsyncError(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ErrorHandler("Please enter all fields", 400));
  }

  try {
    const user = await User.findOne({ email, accountVerified: true }).select(
      "+password"
    );

    if (!user) {
      return next(new ErrorHandler("Invalid credentials", 400));
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);

    if (!isPasswordMatch) {
      return next(new ErrorHandler("Invalid credentials", 401));
    }

    sendToken(user, 200, "Login successful", res);
  } catch (error) {
    return next(new ErrorHandler("Invalid server error", 500));
  }
});

export const logout = catchAsyncError(async (req, res, next) => {
  res
    .status(200)
    .cookie("token", null, {
      expires: new Date(Date.now()),
      httpOnly: true,
    })
    .json({
      success: true,
      message: "Logged out successfully",
    });
});

export const getUser = catchAsyncError(async (req, res, next) => {
  const user = req.user;
  res.status(200).json({
    success: true,
    user,
    message:"User fetched successfully"
  });
});

export const forgotPassword = catchAsyncError(async (req, res, next) => {

    if (!req.body.email) {
    return next(new ErrorHandler("Please enter your email address", 400));
    }

  const user = await User.findOne({
    email: req.body.email,
    accountVerified: true,
  });

  if (!user) {
    return next(new ErrorHandler("Invalid email", 404));
  }

  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  const resetPassword = `${process.env.FRONTEND_URL}/password/reset/${resetToken}`;

  const message = generateForgotPasswordEmailTemplate(resetPassword);

  try {
    await sendEmail({email:user.email,subject:"Password Recovery",message});

    res.status(200).json({
      success: true,
      message: "Email sent",
    });

  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    return next(new ErrorHandler("Email could not be sent", 500));
  }

});


export const resetPassword = catchAsyncError(async(req,res,next)=>{

  // console.log("Isme aya hi nahi kya ")
    // console.log(req.params)
    const token = req.params.token;
    // console.log("token",token)
    const resetPasswordToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
        resetPasswordToken,
        resetPasswordExpire:{$gt:Date.now()}
    });


    if(!user){
        return next(new ErrorHandler("Reset password token is invalid",400));
    }

    if(req.body.password !== req.body.confirmPassword){
        return next(new ErrorHandler("Password does not match",400));
    }

    if(req.body.password.length < 8 || req.body.password.length > 16 || req.body.confirmPassword.length < 8 || req.body.confirmPassword.length > 16){
        return next(new ErrorHandler("Password must be between 8 and 16 characters",400));
    }

    const hashedPassword = await bcrypt.hash(req.body.password,10);

    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();
    sendToken(user,200,"Password reset successful",res);


})

export const updatePassword = catchAsyncError(async(req,res,next)=>{

    const user  = await User.findById(req.user.id).select("+password");

    const {currentPassword,newPassword,confirmPassword} = req.body;

    if(!currentPassword || !newPassword || !confirmPassword){
        return next(new ErrorHandler("Please enter all fields",400));
    }

    const isPasswordMatch = await bcrypt.compare(currentPassword,user.password);

    if(!isPasswordMatch){
        return next(new ErrorHandler("Invalid password",400));
    }


    if(newPassword.length < 8 || newPassword.length > 16 || confirmPassword.length < 8 || confirmPassword.length > 16){
        return next(new ErrorHandler("Password must be between 8 and 16 characters",400));
    }

    if(newPassword !== confirmPassword){
     return next(new ErrorHandler("New password and confirm password does not match",400));   
    }

    const hashedPassword = await bcrypt.hash(newPassword,10);   
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({
        success:true,
        message:"Password updated successfully"
    })


})