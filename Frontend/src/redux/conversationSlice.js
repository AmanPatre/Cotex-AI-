import { createSlice } from "@reduxjs/toolkit"
const conversationSlice = createSlice({
    name:"conversation",
    initialState:{
        conversations:[],
        selectedConversation:null
    },
    reducers:{
        // for updating the whole conversation 
        setConversations:(state,action)=>{
            state.conversations=action.payload
        },
        // adding a conversation in the existing array
        addConversation:(state,action)=>{

          state.conversations.unshift(action.payload) // inserts an array at the start of the array 
        },

         setSelectConversation:(state,action)=>{
          state.selectedConversation=action.payload // inserts an array at the start of the array 
        }




        
    }
})

export const {setConversations , addConversation, setSelectConversation }=conversationSlice.actions // exporting the reducer 
export default conversationSlice.reducer   // exporting the reducer
