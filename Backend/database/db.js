import mongoose from "mongoose"
 const dbName = "Library"

 const connectDB = async ()=>{
    try {
       const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URI}/${dbName}`)
       console.log(`\n MOngoDb connected !! DB Host:${connectionInstance.connection.host}`)
    } catch (error) {
        console.log("Mongodb connection error:",error)
        process.exit(1)
        
    }
}

export default connectDB;