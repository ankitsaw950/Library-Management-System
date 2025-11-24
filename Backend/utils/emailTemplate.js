export function generateVerificationOtpEmailTemplate(otpCode){
    return `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2>Verify Your Email Address</h2>
            <p>Thank you for registering with us. Please use the following OTP code to verify your email address:</p>
            <h3 style="color: #2e6c80;">${otpCode}</h3>
            <p>This OTP code is valid for the next 10 minutes. If you did not request this, please ignore this email.</p>
            <p>Best regards,</p>
            <p>Book Rental System</p>
        </div>
    `;
}


export function generateForgotPasswordEmailTemplate(resetPasswordUrl){
    return `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2>Reset Your Password</h2>
            <p>We received a request to reset your password. Click the link below to reset your password:</p>
            <a href="${resetPasswordUrl}" style="color: #2e6c80;">Reset Password</a>
            <p>If you did not request a password reset, please ignore this email.</p>
            <p>Best regards,</p>
            <p>Book Rental System</p>
        </div>
    `;
}