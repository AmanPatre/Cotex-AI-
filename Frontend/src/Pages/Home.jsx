

import { useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { FcGoogle } from "react-icons/fc";
import { auth,googleProvider } from './../../utils/firebase';
import api from "../../utils/axios";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "../redux/userSlice";
import Sidebar from "../component/Sidebar";
import Artifact from "../component/Artifact";
import ChatArea from "../component/ChatArea";


const Home = () => {
  const {userData}=useSelector(state=>state.user)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [artifactOpen, setArtifactOpen] = useState(false)
  const dispatch = useDispatch()
  console.log(userData)
  const googleLogin = async () => {
    const data = await signInWithPopup(auth, googleProvider);
    const token = await data.user.getIdToken();
    await handleLogin(token);
    console.log(data);
  };

  const handleLogin = async (token) => {
    try {
      const { data } = await api.post("/api/auth/login", {token});
      dispatch(setUserData(data))
      console.log(data);
    } catch (error) {
      console.log(error);
    }
  };
  return  (
  <div className="h-dvh w-full flex bg-[#0d0f14] text-white overflow-hidden relative">
    <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)}/>
    <ChatArea
      onOpenSidebar={() => setSidebarOpen(true)}
      onOpenArtifact={() => setArtifactOpen(true)}
    />
    <Artifact isOpen={artifactOpen} onClose={() => setArtifactOpen(false)}/>
  {!userData && <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur">
      <div className="w-full max-w-[340px] bg-[#13151c] border border-white/[0.08] rounded-2xl p-6 sm:p-7 flex flex-col gap-5">

        <div className="flex flex-col gap-1">
          <h2 className="text-[17px] font-semibold text-slate-100 tracking-tight">
            Welcome to CortexAI
          </h2>

          <p className="text-[13px] text-slate-500">
            Please login to continue using the app.
          </p>
        </div>

        <button className="w-full flex items-center justify-center gap-3 py-[11px] rounded-xl text-sm font-medium text-black/90 bg-white hover:bg-gray-200 transition-colors cursor-pointer" onClick={googleLogin}>
          <FcGoogle size={15}  />
          Continue With Google
        </button>

      </div>
    </div> }
    

  </div>
)};

export default Home;
