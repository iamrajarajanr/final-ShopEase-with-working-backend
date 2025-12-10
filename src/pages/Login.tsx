import { useState } from "react";
import { useShop } from "@/context/ShopContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Package } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const Login = () => {
  const { login, user } = useShop();
  const navigate = useNavigate();

  // Login state
  const [loginEmail, setLoginEmail] = useState(""); // can be email OR mobile
  const [loginPassword, setLoginPassword] = useState("");

  // Signup state
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [signupPassword, setSignupPassword] = useState("");

  // If already logged in, redirect home
  if (user) {
    navigate("/");
    return null;
  }

  // Handle login with proper async error handling
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!loginEmail || !loginPassword) {
      toast.error("Please enter email/mobile and password");
      return;
    }

    try {
      // login is expected to throw on failure (as implemented in ShopContext)
      await login(loginEmail, loginPassword);
      toast.success("Welcome back!");
      navigate("/");
    } catch (err: any) {
      const msg = err?.message || "Login failed";
      toast.error(msg);
      console.error("Login error:", err);
    }
  };

  // Register user on backend, then login automatically
  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!signupName || !signupEmail || !mobile || signupPassword.length < 6) {
      toast.error(
        "Please fill all fields. Password must be at least 6 characters."
      );
      return;
    }

    try {
      const res = await fetch(`${API}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: signupName,
          email: signupEmail,
          password: signupPassword,
          mobile, // send mobile to backend
        }),
      });

      let body: any = null;
      try {
        body = await res.json();
      } catch (e) {
        // ignore non-json responses
      }

      if (!res.ok) {
        const serverMsg =
          body?.message || res.statusText || "Registration failed";
        throw new Error(serverMsg);
      }

      // registration success — now login to get token & user saved
      try {
        await login(signupEmail, signupPassword);
        toast.success("Account created successfully!");
        navigate("/");
      } catch (loginErr: any) {
        const lm = loginErr?.message || "Registered but login failed";
        toast.error(lm);
        console.error("Post-register login failed:", loginErr);
      }
    } catch (err: any) {
      const msg = err?.message || "Registration failed";
      toast.error(msg);
      console.error("Signup error:", err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero p-4">
      <Card className="w-full max-w-md p-8 animate-scale-in">
        <div className="flex items-center justify-center mb-6">
          <div className="w-12 h-12 bg-gradient-hero rounded-lg flex items-center justify-center mr-3">
            <Package className="w-7 h-7 text-primary-foreground" />
          </div>
          <span className="text-2xl font-bold bg-gradient-hero bg-clip-text text-transparent">
            ShopEase
          </span>
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>

          {/* LOGIN TAB */}
          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="login-email">Email or Mobile Number</Label>
                <Input
                  id="login-email"
                  type="text"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="you@example.com or 9876543210"
                  required
                />
              </div>
              <div>
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              <Button type="submit" className="w-full" size="lg">
                Login
              </Button>
            </form>
          </TabsContent>

          {/* SIGNUP TAB */}
          <TabsContent value="signup">
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <Label htmlFor="signup-name">Full Name</Label>
                <Input
                  id="signup-name"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div>
                <Label htmlFor="signup-email">Email</Label>
                <Input
                  id="signup-email"
                  type="email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div>
                <Label htmlFor="signup-mobile">Mobile Number</Label>
                <Input
                  id="signup-mobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="Enter your mobile number"
                  required
                />
              </div>
              <div>
                <Label htmlFor="signup-password">Password</Label>
                <Input
                  id="signup-password"
                  type="password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
              <Button type="submit" className="w-full" size="lg">
                Create Account
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <p className="text-center text-sm text-muted-foreground mt-6">
          By continuing, you agree to our Terms &amp; Privacy Policy
        </p>
      </Card>
    </div>
  );
};

export default Login;
