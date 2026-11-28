import express from "express"
import dotenv from "dotenv"
import router from "./routes/chat.route.js"
dotenv.config()
const port = process.env.port
const app=express()
app.use(express.json())
app.use("/",router)

app.get("/", (req,res)=>{
    res.json({message:"Hello From Chat !!!"})
})

app.listen(port,()=>{
    console.log(`Chat  started at port ${port}`)
})