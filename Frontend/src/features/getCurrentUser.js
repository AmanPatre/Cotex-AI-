import api from "../../utils/axios"

const getCurrentUser=async()=>{
    try{
        const {data} = await api.get("/api/me")
        console.log(data)
        return data
    }
    catch(error){
        // 401 just means the user isn't logged in (or the session expired)
        if(error.response?.status === 401) return null
        console.log(error)
        return null
    }
}


export default getCurrentUser