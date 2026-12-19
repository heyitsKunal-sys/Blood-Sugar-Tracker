import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithCustomToken } from "firebase/auth";
import { HeartPulse, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { auth } from "../config/firebase";
import api from "../services/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";

function AuthPage({ isRegister = false }) {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      if (isRegister) {
        await api.post("/auth/register", {
          name,
          email,
          password
        });

        toast.success("Account created successfully");

        navigate("/login");
      } else {
        const response = await api.post("/auth/login", {
          email,
          password
        });

        const token = response.data.customToken;

        await signInWithCustomToken(auth, token);

        toast.success("Login successful");

        navigate("/dashboard");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to complete authentication. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-violet-50 flex items-center justify-center p-5">
      <div className="w-full max-w-md">

        <div className="flex items-center justify-center gap-2 mb-2">
          <HeartPulse className="size-9 text-violet-600" />

          <h1 className="text-3xl font-bold text-violet-700">
            Sweety
          </h1>
        </div>

        <p className="text-center text-muted-foreground mb-8">
          Your personal glucose tracker
        </p>

        <Card className="shadow-lg border-violet-100">
          <CardHeader>
            <CardTitle className="text-2xl">
              {isRegister ? "Create account" : "Welcome back"}
            </CardTitle>

            <CardDescription>
              {isRegister
                ? "Start tracking your glucose readings."
                : "Sign in to view your readings."}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">

              {isRegister && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>

                  <Input
                    id="name"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>

                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>

                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={isRegister ? 8 : undefined}
                    className="pr-10"
                    required
                  />

                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-violet-600 hover:bg-violet-700"
              >
                {loading
                  ? "Please wait..."
                  : isRegister
                  ? "Create account"
                  : "Sign in"}
              </Button>

              <p className="text-sm text-center text-muted-foreground">
                {isRegister
                  ? "Already have an account?"
                  : "Don't have an account?"}

                <Link
                  to={isRegister ? "/login" : "/register"}
                  className="ml-1 text-violet-600 font-medium hover:underline"
                >
                  {isRegister ? "Sign in" : "Register"}
                </Link>
              </p>

            </form>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}

export default AuthPage;