import axios from "axios"
import { graph } from "../graph/graph.js"

export const agent = async(req,res)=>{

    try{

        const userId = req.headers["x-user-id"]
        if(!userId){
            return res.status(401).json({message:"Unauthorized"})
        }

        const {convoId}= req.params
        const{prompt}=req.body ?? {}

        if(!prompt?.trim()){
            return res.status(400).json({message:"Prompt is required"})
        }

        //api for the savving of the message
        await axios.post(`${process.env.CHAT_SERVICE}/conversation/${convoId}/save-message`, {role:"user", content:prompt},
            { headers: { "x-user-id": userId } }
)

 const result  = await graph.invoke({
            prompt, conversationId: convoId
        })
       const response =  result.aiResponse

       await axios.post(`${process.env.CHAT_SERVICE}/conversation/${convoId}/save-message`, {role:"assistant", content:response},
            { headers: { "x-user-id": userId } })

      return res.status(200).json(response)


    }
    catch(error){
        console.error("agent controller error:", error.response?.data ?? error.message)
        return res.status(500).json({message:`Agent Error ${error}`})
    }


    
}