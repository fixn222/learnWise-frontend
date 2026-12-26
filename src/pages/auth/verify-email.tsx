import { useState } from "react";
import {
  useIsAuthenticated,
  useLink,
  useNotification,
} from "@refinedev/core";
import { Navigate, useSearchParams } from "react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { AuthCard } from "./auth-card";

/** Shown after signing up, and where the emailed link lands. */
const VerifyEmail = () => {
  const [params] = useSearchParams();
  const linkFailed = params.has("error");
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [isSending, setIsSending] = useState(false);
  const { data: auth, isLoading } = useIsAuthenticated();
  const { open } = useNotification();
  const Link = useLink();

  if (isLoading) return null;
  // A working link signs the user in, so there is nothing left to do here.
  if (auth?.authenticated) return <Navigate to="/" replace />;

  const handleResend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSending(true);
    const { error } = await authClient.sendVerificationEmail({ email });
    setIsSending(false);
    open?.(
      error
        ? {
            type: "error",
            message: "Email not sent",
            description: error.message || "Please try again.",
          }
        : {
            type: "success",
            message: "Check your email",
            description: "If that account needs verifying, a link is on its way.",
          }
    );
  };

  return (
    <AuthCard
      title={linkFailed ? "Link expired" : "Verify your email"}
      description={
        linkFailed
          ? "That verification link is invalid or has expired. Send yourself a new one."
          : "We sent you a link. Open it to finish signing in."
      }
    >
      <form onSubmit={handleResend} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <Button type="submit" className="w-full" disabled={isSending}>
          {isSending ? "Sending..." : "Send a new link"}
        </Button>
        <p className="text-center text-sm">
          <Link to="/login" className="underline">
            Back to sign in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
};

export default VerifyEmail;
