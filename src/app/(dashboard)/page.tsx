import { auth } from "@/lib/auth";
import DashboardNavbar from "@/modules/dashboard/ui/components/DashboardNavbar";
import HomeView from "@/modules/home/ui/views/HomeView";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

const Page = async () => {
  const session =  auth.api.getSession({
    headers: await headers()
  });
  
  if (!session) {
    redirect('/sign-in');
  }

  return(
     <>
   <DashboardNavbar/>
  <HomeView />
  </>)
   
};

export default Page;
