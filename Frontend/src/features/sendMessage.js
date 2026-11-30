import api from "../../utils/axios"

export const sendMessage = async(payload)=>{
    try{
        const {convoId} = payload
        const {data} = await api.post(`/api/agent/chat/${convoId}` , payload )
        return data 
    }
    catch(error){
        console.log(error)
        return null
    }
}