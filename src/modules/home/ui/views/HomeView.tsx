"use client";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { redirect } from "next/navigation";


const HomeView = () => {
  const signoutHandler=async()=>{
    await authClient.signOut({
      fetchOptions:{
        onSuccess:()=>{
          redirect('/sign-in')
        }
      } 
    })
  };
  return (
    <div>
      <h1>Home view</h1>
      <div>
        <Button className="bg-sidebar-primary" onClick={signoutHandler}>Sign out</Button>
      </div>
    </div>
  );
};

export default HomeView;
