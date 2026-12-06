import React from "react";
import SignupDialog from "./SignupDialog";
import { LogOut, Plane, User, Briefcase, Radio, ShieldCheck } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { clearUser } from "@/store";
import { useRouter } from "next/router";

const Navbar = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.user.user);
  const router = useRouter();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const logout = () => {
    dispatch(clearUser());
    router.push("/");
  };

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="flex items-center space-x-2.5 text-left group"
        >
          <div className="bg-red-600 p-1.5 rounded-lg text-white group-hover:bg-red-700 transition-colors">
            <Plane className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-gray-900">
              Make<span className="text-red-600">MyTour</span>
            </span>
          </div>
        </button>

        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium text-gray-600">
          <button
            type="button"
            onClick={() => router.push("/")}
            className={`hover:text-blue-600 transition-colors ${
              router.pathname === "/" ? "text-blue-600 font-semibold" : ""
            }`}
          >
            Flights & Hotels
          </button>
          <button
            type="button"
            onClick={() => router.push("/flight-status")}
            className={`flex items-center space-x-1.5 hover:text-blue-600 transition-colors ${
              router.pathname === "/flight-status" ? "text-blue-600 font-semibold" : ""
            }`}
          >
            <Radio className="w-4 h-4 text-emerald-600" />
            <span>Flight Status</span>
          </button>
          {mounted && user && (
            <button
              type="button"
              onClick={() => router.push("/profile")}
              className={`flex items-center space-x-1.5 hover:text-blue-600 transition-colors ${
                router.pathname === "/profile" ? "text-blue-600 font-semibold" : ""
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>My Trips</span>
            </button>
          )}
        </nav>

        <div className="flex items-center space-x-3">
          {!mounted ? null : user ? (
            <>
              {user.role === "ADMIN" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => router.push("/admin")}
                  className="border-slate-300 text-slate-800 hover:bg-slate-100 font-semibold flex items-center space-x-1.5"
                >
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>Admin</span>
                </Button>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative flex items-center space-x-2 px-2 py-1.5 rounded-full hover:bg-gray-100"
                  >
                    <Avatar className="h-8 w-8 border border-blue-200">
                      <AvatarFallback className="bg-blue-600 text-white font-semibold text-sm">
                        {user?.firstName?.charAt(0)?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline text-sm font-semibold text-gray-800">
                      Hi, {user?.firstName}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 bg-white" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-semibold leading-none text-gray-900">
                        {user?.firstName} {user?.lastName}
                      </p>
                      <p className="text-xs leading-none text-gray-500">
                        {user?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push("/profile")} className="cursor-pointer">
                    <User className="mr-2 h-4 w-4 text-gray-600" />
                    <span>My Profile & Bookings</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/flight-status")} className="cursor-pointer md:hidden">
                    <Radio className="mr-2 h-4 w-4 text-emerald-600" />
                    <span>Live Flight Status</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="cursor-pointer text-red-600 focus:text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <SignupDialog
              trigger={
                <Button className="bg-blue-600 text-white hover:bg-blue-700 font-semibold px-4">
                  Login / Sign Up
                </Button>
              }
            />
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;