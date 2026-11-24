import { auth } from "../config/firebase.js"
import prisma from "../src/lib/prisma.js"
import redis from "../../../Shared/redis/redis.js"

const login = async (req, res) => {
    try {
        const { token } = req.body
        if (!token) {
            return res.status(400).json({ message: "Token is required" })
        }

        const decoded = await auth.verifyIdToken(token)

        //here I have to find a user with the user id decoded.uid
        let user = await prisma.user.findUnique({
            where: { firebaseUID: decoded.uid }
        })

        if (!user) {
            // if the user is not found create the user
            user = await prisma.user.create({
                data: {
                    firebaseUID: decoded.uid,
                    email: decoded.email,
                    name: decoded.name ?? null,
                    avatar: decoded.picture ?? "" // avatar is required in the schema
                }
            })
        }

        const sessionId = crypto.randomUUID()
        await redis.set(`sesssion-${sessionId}` , JSON.stringify({
            userId:user.firebaseUID,
            name:user.name,
            email:user.email,
            avatar:user.avatar
    }),"EX",7 * 24 * 60 * 60 )

    res.cookie("session", sessionId, {
    httpOnly: true,
    secure: false,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000
})

        return res.status(200).json(user)
    }
    catch (error) {
        if (error.code?.startsWith("auth/")) {
            return res.status(401).json({ message: "Invalid or expired token" })
        }
        console.error("Login error:", error)
        return res.status(500).json({ message: "Internal server error" })
    }
}

const logout = async(req,res)=>{

    try{
        //delete the cookie and the session inside the redis 
        //redis 

        const sessionId = req.cookies?.session
        await redis.del(`sesssion-${sessionId}`)

        res.clearCookie("session")

        return res.status(200).json({message:"Logout Successfully"})


    }
    catch(error){
        return res.status(500).json({
            message:`Login error : ${error}`
        })

    }

}

export { login , logout }
