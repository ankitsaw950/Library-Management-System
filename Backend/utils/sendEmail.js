import nodeMailer from 'nodemailer';

export const sendEmail = async({email,subject,message})=>{
    console.log("Email page me :",email)
    console.log("Email page me :",subject)
    console.log("Email page me :",message)

    const transporter = nodeMailer.createTransport({
        host:process.env.SMTP_HOST,
        service:process.env.SMTP_SERVICE,
        port:process.env.SMTP_PORT,
        auth:{
            user:process.env.SMTP_EMAIL,
            pass:process.env.SMTP_PASSWORD
        },
        debug: true, // Logs detailed SMTP messages
    })
   
    const mailOptions = {
        from:process.env.SMTP_EMAIL,
        to:email,
        subject,
        html:message
    }  

    await transporter.sendMail(mailOptions);

}