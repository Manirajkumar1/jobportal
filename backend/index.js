import express from 'express'
import cookieParser from 'cookie-parser';
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './utils/db.js';
import userRoute from "./routes/user.routes.js"
dotenv.config({})


const app = express()



//middleware
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(cookieParser())
const  corsOption = {
    origin:'http://localhost:7153',
    credentials: true
}
app.use(cors(corsOption))
const PORT = process.env.PORT || 3000;

// api
app.use("/api/v1/user", userRoute)

app.listen(PORT, () => {
    connectDB()
    console.log(`server linsten on port:${PORT}`);
    
})