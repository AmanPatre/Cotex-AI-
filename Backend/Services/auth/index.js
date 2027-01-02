import express from "express"
import dotenv from "dotenv"
import router from "./routes/auth.route.js"
import cookieParser from "cookie-parser"
dotenv.config()
const port = process.env.PORT || 8001
const app=express()
app.use(express.json())
app.use(cookieParser())

app.use("/",router)
app.get("/", (req,res)=>{
    res.json({message:"Hello From Auth !!!"})
})

app.listen(port,()=>{
    console.log(`Auth started at port ${port}`)
})