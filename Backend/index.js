import { app } from "./app.js";
import  connectDB  from "./database/db.js"
import {v2 as cloudinary}  from "cloudinary";
cloudinary.config({
    cloud_name:process.env.CLOUDINARY_CLIENT_NAME,
    api_key:process.env.CLOUDINARY_CLIENT_API,
    api_secret:process.env.CLOUDINARY_CLIENT_SECRET
})


connectDB()
.then(()=>{
    app.listen(process.env.PORT  || 8000,()=>{
        console.log(` Server is running on port : ${process.env.PORT}`)
    })
})
.catch((err)=>{
console.log("MongoDb connection failed !!!",err)
})