import { createSlice } from "@reduxjs/toolkit"
const userSlice = createSlice({
    name:"user",
    initialState:{
        userData:null
    },
    reducers:{
        setUserData:(state,action)=>{
            state.userData=action.payload
        }
    }
})

export const {setUserData}=userSlice.actions // exporting the reducer 
export default userSlice.reducer   // exporting the reducer
