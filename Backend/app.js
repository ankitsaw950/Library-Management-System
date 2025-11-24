import express from "express"
import { config } from "dotenv"
import cookieParser from "cookie-parser"
import cors from "cors"

import { errorMiddleware } from "./middleware/errorMiddleware.js"

import expressFileUpload from "express-fileupload"
import { notifyUsers } from "./services/notifyUsers.js"

// import the routes 
import authRoutes from "./routes/auth.routes.js"
import bookRoutes from "./routes/book.routes.js"
import borrowRoutes from "./routes/borrow.routes.js"
import userRouter from "./routes/user.routes.js"
import { removeUnverifiedUser } from "./services/removeUnverifiedUser.js"


export const app = express()

config({
    path:".env"
})

app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(cookieParser())
app.use(expressFileUpload({
    useTempFiles:true,
    tempFileDir:"/tmp/",
}))
app.use(cors({
    origin:[process.env.FRONTEND_URL],
    methods:["GET","POST","PUT","DELETE"],
    credentials:true
}))

notifyUsers()
removeUnverifiedUser()



app.use("/auth",authRoutes)
app.use("/book",bookRoutes)
app.use("/borrow",borrowRoutes)
app.use("/user",userRouter)


app.use(errorMiddleware)