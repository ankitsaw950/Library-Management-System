import { generateVerificationOtpEmailTemplate } from "./emailTemplate.js"
import { sendEmail } from "./sendEmail.js"

export async function sendVerificationCode(verificationCode,email,res){
    try {
        const message = generateVerificationOtpEmailTemplate(verificationCode)

        // console.log("Send verification page : ",email)
        // console.log("Send verification page : ",message)
        sendEmail({
            email:email,
            subject:"Verification Code",
            message:message
        })

        return res.status(200).json({
            success:true,
            message:"Verification code sent to your email."
        })
        
    } catch (error) {
        return res.status(500).json({
            success:false,
            mesaage:"Verfication code failed to send."
        })
        
    }
}