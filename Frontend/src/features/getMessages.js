import api from "../../utils/axios"
export const getMessags = async(convId)=>{

    try{
        const { data } = await api.get(`/api/chat/get-messages/${convId}`)
        console.log(data.message)
        return data.message ?? []   // backend sends the conversation; its messages are in "message"

    }
    catch(error){
        console.log(error)
        return []
    }
}