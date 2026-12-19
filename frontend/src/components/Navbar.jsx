import { NavLink } from "react-router-dom";
import { HeartPulse, LogOut } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuth } from "../../context/AuthContext";

function Navbar() {
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully");
    } catch {
      toast.error("Logout failed");
    }
  };

  const linkStyle = ({ isActive }) =>
    isActive
      ? "text-violet-600 font-semibold"
      : "text-gray-500 hover:text-violet-600";

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">

        <div className="flex items-center gap-2">
          <HeartPulse className="size-8 text-violet-600" />

          <h1 className="text-2xl font-bold text-violet-700">
            Sweety
          </h1>
        </div>

        <nav className="flex gap-6 text-sm">
          <NavLink to="/dashboard" className={linkStyle}>
            Dashboard
          </NavLink>

          <NavLink to="/reports" className={linkStyle}>
            Reports
          </NavLink>
        </nav>

        <Button variant="outline" onClick={handleLogout}>
          <LogOut size={16} />
          Logout
        </Button>

      </div>
    </header>
  );
}

export default Navbar;