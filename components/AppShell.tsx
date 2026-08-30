import { Footer } from "@/components/Footer";
import { NavBar } from "@/components/NavBar";
import { AppSidebar } from "@/components/AppSidebar";
import { getCurrentUser } from "@/lib/currentUser";

type Props = {
  children: React.ReactNode;
  modal: React.ReactNode;
};

export async function AppShell({ children, modal }: Props) {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <>
        <NavBar />
        {children}
        {modal}
        <Footer />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white lg:flex">
      <AppSidebar user={{ username: user.username, role: user.role }} />
      <div className="min-w-0 flex-1">
        {children}
        {modal}
      </div>
    </div>
  );
}
