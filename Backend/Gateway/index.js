import express from "express"
import dotenv from "dotenv"
import proxy from "express-http-proxy"
dotenv.config()
const port = process.env.port
const app=express()

app.use("/auth",proxy(process.env.AUTH_SERVICE))

app.get("/", (req,res)=>{
    res.json({message:"Hello From Gateway !!!"})
})

app.listen(port,()=>{
    console.log(`Auth started at port ${port}`)
})