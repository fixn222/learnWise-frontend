import type { AuthProvider } from "@refinedev/core";
import {
  authClient,
  forgetCurrentUser,
  getCurrentUser,
} from "@/lib/auth-client";

type AuthError = { code?: string; message?: string };

const failure = (name: string, error: AuthError) => ({
  success: false as const,
  error: {
    name,
    message: error.message || "Could not reach the server. Please try again.",
  },
});

const verifyEmailPath = (email: string) =>
  `/verify-email?email=${encodeURIComponent(email)}`;

export const authProvider: AuthProvider = {
  login: async ({ email, password, remember }) => {
    const { error } = await authClient.signIn.email({
      email,
      password,
      rememberMe: Boolean(remember),
    });
    forgetCurrentUser();

    // The API has just emailed a new verification link.
    if (error?.code === "EMAIL_NOT_VERIFIED") {
      return { success: true, redirectTo: verifyEmailPath(email) };
    }
    if (error) return failure("Sign in failed", error);

    // No redirectTo: Refine returns the user to the page they first asked for.
    return { success: true };
  },

  register: async ({ name, email, password }) => {
    const { error } = await authClient.signUp.email({ name, email, password });
    if (error) return failure("Sign up failed", error);
    return { success: true, redirectTo: verifyEmailPath(email) };
  },

  forgotPassword: async ({ email }) => {
    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return failure("Request failed", error);
    return {
      success: true,
      successNotification: {
        message: "Check your email",
        description: "If that account exists, a reset link is on its way.",
      },
    };
  },

  updatePassword: async ({ password, token }) => {
    const { error } = await authClient.resetPassword({
      newPassword: password,
      token,
    });
    if (error) return failure("Password not changed", error);
    return {
      success: true,
      redirectTo: "/login",
      successNotification: {
        message: "Password changed",
        description: "Sign in with your new password.",
      },
    };
  },

  logout: async () => {
    const { error } = await authClient.signOut();
    if (error) return failure("Sign out failed", error);
    // A full page load, so the next person on this computer can't see cached data.
    window.location.replace("/login");
    return { success: true };
  },

  check: async () => {
    try {
      if (await getCurrentUser()) return { authenticated: true };
      return { authenticated: false, redirectTo: "/login" };
    } catch (error) {
      return {
        authenticated: false,
        redirectTo: "/login",
        error: { name: "Connection problem", message: (error as Error).message },
      };
    }
  },

  onError: async (error) => {
    // 403 means signed in but not allowed, so only 401 ends the session.
    if (error?.statusCode === 401) {
      forgetCurrentUser();
      return { logout: true, redirectTo: "/login" };
    }
    return {};
  },

  getIdentity: getCurrentUser,
  getPermissions: async () => (await getCurrentUser())?.role ?? null,
};
