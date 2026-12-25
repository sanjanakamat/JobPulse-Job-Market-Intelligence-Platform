import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Activity, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "./session";
import { toast } from "sonner";
export default function AuthPage() {
  const location = useLocation(),
    registering = location.pathname === "/register",
    navigate = useNavigate(),
    { signIn } = useAuth();
  const schema = z.object({
    name: registering
      ? z.string().trim().min(1, "Enter your name").max(100)
      : z.string(),
    email: z.string().trim().email().max(255),
    password: z
      .string()
      .min(registering ? 8 : 1)
      .refine(
        (v) => new TextEncoder().encode(v).length <= 72,
        "Password must be at most 72 bytes",
      ),
  });
  type Form = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const [error, setError] = useState("");
  async function submit(data: Form) {
    setError("");
    try {
      if (registering) {
        await api.register(data);
        toast.success("Account created. Please log in.");
        reset();
        navigate("/login");
      } else {
        const result = await api.login({
          email: data.email,
          password: data.password,
        });
        signIn(result);
        const next = (location.state as { from?: string } | null)?.from;
        navigate(next?.startsWith("/") && !next.startsWith("//") ? next : "/", {
          replace: true,
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    }
  }
  return (
    <div className="auth-shell">
      <div className="auth-brand">
        <div className="brand text-white">
          <Activity /> JobPulse
        </div>
        <div>
          <p className="text-teal-200 text-sm mb-4">JOB MARKET INTELLIGENCE</p>
          <h1>Make your next career move with clarity.</h1>
          <p className="mt-5 text-teal-100 max-w-sm">
            Explore job listings, see in-demand skills and track the
            opportunities that matter to you.
          </p>
        </div>
        <span className="text-xs text-teal-200">
          JobPulse · Career intelligence workspace
        </span>
      </div>
      <div className="auth-form">
        <Link to="/" className="text-sm text-primary">
          ← Back to overview
        </Link>
        <h1 className="mt-8">
          {registering ? "Create your account" : "Welcome back"}
        </h1>
        <p className="muted mt-2">
          {registering
            ? "Start building your career profile."
            : "Sign in to access your personal workspace."}
        </p>
        <form className="mt-7 space-y-4" onSubmit={handleSubmit(submit)}>
          {registering && (
            <label className="field">
              Name
              <Input autoComplete="name" {...register("name")} />
              <small>{errors.name?.message}</small>
            </label>
          )}
          <label className="field">
            Email
            <Input type="email" autoComplete="email" {...register("email")} />
            <small>{errors.email?.message}</small>
          </label>
          <label className="field">
            Password
            <Input
              type="password"
              autoComplete={registering ? "new-password" : "current-password"}
              {...register("password")}
            />
            <small>{errors.password?.message}</small>
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <Button className="w-full" disabled={isSubmitting}>
            {isSubmitting
              ? "Please wait…"
              : registering
                ? "Create account"
                : "Sign in"}
            <ArrowRight />
          </Button>
        </form>
        <p className="mt-6 text-sm text-muted-foreground">
          {registering ? "Already registered?" : "New to JobPulse?"}{" "}
          <Link
            className="font-semibold text-primary"
            to={registering ? "/login" : "/register"}
          >
            {registering ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>
    </div>
  );
}
