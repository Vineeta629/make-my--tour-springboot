// import React, { useState } from "react";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
//   DialogDescription,
// } from "./ui/dialog";
// import { Button } from "./ui/button";
// import { Label } from "./ui/label";
// import { Input } from "./ui/input";
// import {signup,login} from "../api";
// import {setUser} from "@/store";
// import { useDispatch } from "react-redux";


// const SignupDialog = () => {
//   const [isSignup, setIsSignup] = useState(true);
//   const [firstName, setFirstName] = useState("");
//   const [lastName, setLastName] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [phoneNumber, setPhoneNumber] = useState("");
//   const dispatch=useDispatch()

//   const handleAuth = async(e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();

//     if (isSignup) {
//       const signin=await signup( firstName,
//   lastName,
//   email,
//   phoneNumber,
//   password);

//   dispatch(setUser(signin));
//     } else {
//       //console.log(email, password);
//       const data=await login( email,password);
//   dispatch(setUser(data));
      
//     }
//   };

//   const clearForm = () => {
//     setFirstName("");
//     setLastName("");
//     setEmail("");
//     setPassword("");
//     setPhoneNumber("");
//   };

//   const toggleForm = () => {
//     setIsSignup(!isSignup);
//     clearForm();
//   };

//   return (
//     <Dialog>
//       <DialogTrigger
//         render={
//           <Button
//             variant="outline"
//             className="bg-white text-black hover:bg-gray-200"
//           >
//             Sign Up
//           </Button>
//         }
//       />

//       <DialogContent className="bg-white">
//         <DialogHeader>
//           <DialogTitle>
//             {isSignup ? "Create Account" : "Welcome Back"}
//           </DialogTitle>

//           <DialogDescription>
//             {isSignup
//               ? "Join us to start booking your travels"
//               : "Enter your credentials to access your account"}
//           </DialogDescription>
//         </DialogHeader>

//         <form onSubmit={handleAuth} className="space-y-4 py-4">
//           {isSignup && (
//             <div className="grid grid-cols-2 gap-4">
//               <div className="space-y-2">
//                 <Label htmlFor="firstName">First Name</Label>
//                 <Input
//                   id="firstName"
//                   value={firstName}
//                   onChange={(e) => setFirstName(e.target.value)}
//                   required
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="lastName">Last Name</Label>
//                 <Input
//                   id="lastName"
//                   value={lastName}
//                   onChange={(e) => setLastName(e.target.value)}
//                   required
//                 />
//               </div>
//             </div>
//           )}

//           <div className="space-y-2">
//             <Label htmlFor="email">Email</Label>
//             <Input
//               id="email"
//               type="email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//             />
//           </div>

//           <div className="space-y-2">
//             <Label htmlFor="password">Password</Label>
//             <Input
//               id="password"
//               type="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               required
//             />
//           </div>

//           {isSignup && (
//             <div className="space-y-2">
//               <Label htmlFor="phoneNumber">Phone Number</Label>
//               <Input
//                 id="phoneNumber"
//                 type="tel"
//                 value={phoneNumber}
//                 onChange={(e) => setPhoneNumber(e.target.value)}
//                 required
//               />
//             </div>
//           )}

//           <Button
//             type="submit"
//             className="w-full bg-blue-600 text-white"
//             variant="outline"
//           >
//             {isSignup ? "Sign Up" : "Login"}
//           </Button>
//         </form>

//         <div className="text-center text-sm">
//           {isSignup ? (
//             <>
//               Already have an account?{" "}
//               <Button
//                 type="button"
//                 variant="link"
//                 className="p-0 text-blue-600"
//                 onClick={toggleForm}
//               >
//                 Login
//               </Button>
//             </>
//           ) : (
//             <>
//               Don't have an account?{" "}
//               <Button
//                 type="button"
//                 variant="link"
//                 className="p-0 text-blue-600"
//                 onClick={toggleForm}
//               >
//                 Sign Up
//               </Button>
//             </>
//           )}
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default SignupDialog;



import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { DialogDescription } from "@radix-ui/react-dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { signup, login } from "../api";
import { setUser } from "@/store";
import { useDispatch } from "react-redux";
const SignupDialog = ({trigger}:any) => {
  const [isSignup, setIsSignup] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [open, setopem] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const dispatch = useDispatch();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    if (isSignup) {
      try {
        const signin = await signup(
          firstName,
          lastName,
          email,
          phoneNumber,
          password
        );
        if (!signin || !signin.id) {
          setErrorMsg("Unable to create account. Please verify your details.");
          return;
        }
        dispatch(setUser(signin));
        setopem(false);
        clearform();
      } catch (error: any) {
        setErrorMsg(
          error?.response?.data?.message ||
            error?.message ||
            "Signup failed. Email may already be registered."
        );
      } finally {
        setSubmitting(false);
      }
    } else {
      try {
        const data = await login(email, password);
        if (!data || !data.id) {
          setErrorMsg("Invalid email or password. Please try again.");
          return;
        }
        dispatch(setUser(data));
        setopem(false);
        clearform();
      } catch (error: any) {
        setErrorMsg(
          error?.response?.data?.message ||
            "Login failed. Please check your credentials."
        );
      } finally {
        setSubmitting(false);
      }
    }
  };
  const clearform = () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPassword("");
    setPhoneNumber("");
  };
  return (
    <Dialog open={open} onOpenChange={setopem}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            {isSignup ? "Create Account" : "Welcome Back"}
          </DialogTitle>
          <DialogDescription>
            {isSignup
              ? "Join us to start booking your travels."
              : "Enter your credentials to access your account."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleAuth} className="space-y-4 py-4">
          {isSignup && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {isSignup && (
            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Input
                id="phoneNumber"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
              />
            </div>
          )}
          {errorMsg && (
            <div className="p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {errorMsg}
            </div>
          )}
          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
          >
            {submitting
              ? "Please wait..."
              : isSignup
              ? "Create Account"
              : "Login"}
          </Button>
        </form>
        <div className="text-center text-sm">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <Button
                type="button"
                variant="link"
                className="p-0 text-blue-600"
                onClick={() => {
                  setIsSignup(false);
                  setErrorMsg("");
                }}
              >
                Login
              </Button>
            </>
          ) : (
            <>
              Don't have an account?{" "}
              <Button
                type="button"
                variant="link"
                className="p-0 text-blue-600"
                onClick={() => {
                  setIsSignup(true);
                  setErrorMsg("");
                }}
              >
                Sign Up
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SignupDialog;