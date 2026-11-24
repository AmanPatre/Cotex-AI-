import redis from "../../Shared/redis/redis.js"

const protect = async(req,res, next)=>{
    try{
        const sessionId=req.cookies?.session
        if(!sessionId){
            return res.status(401).json({message: "Unauthorized"})
        }
       const session =  await redis.get(`sesssion-${sessionId}`)

       if(!session){
        res.clearCookie("session")
        return res.status(401).json({message:"Session Expired"})
       }
       req.user=JSON.parse(session)
       next()
    }
    catch(error){
        return res.status(500).json({message : `Protect Error: ${error}`})

    }

}

export default protect
