import { useState } from "react";
import {
  useLink,
  useNotification,
  useUpdatePassword,
} from "@refinedev/core";
import { useSearchParams } from "react-router";

import { InputPassword } from "@/components/refine-ui/form/input-password";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MIN_PASSWORD_LENGTH } from "@/constants";
import { AuthCard } from "./auth-card";

const ResetPassword = () => {
  const [params] = useSearchParams();
  const token = params.get("token");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { open } = useNotification();
  const { mutate: updatePassword, isPending } = useUpdatePassword();
  const Link = useLink();

  if (!token) {
    return (
      <AuthCard
        title="Link expired"
        description="This reset link is invalid or has already been used."
      >
        <Button asChild className="w-full">
          <Link to="/forgot-password">Request a new link</Link>
        </Button>
      </AuthCard>
    );
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      open?.({ type: "error", message: "Passwords don't match" });
      return;
    }
    updatePassword({ password, token });
  };

  return (
    <AuthCard
      title="Choose a new password"
      description={`Use at least ${MIN_PASSWORD_LENGTH} characters.`}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <InputPassword
            id="password"
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <InputPassword
            id="confirmPassword"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={isPending}>
          {isPending ? "Saving..." : "Change password"}
        </Button>
      </form>
    </AuthCard>
  );
};

export default ResetPassword;
