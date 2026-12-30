import { useIsAuthenticated } from "@refinedev/core";
import { GraduationCap, Loader2 } from "lucide-react";
import { Link, Outlet } from "react-router";
import { Layout } from "@/components/refine-ui/layout/layout";
import { ThemeToggle } from "@/components/refine-ui/theme/theme-toggle";
import { Button } from "@/components/ui/button";

const GuestLayout = () => (
  <div className="flex min-h-svh flex-col">
    <header className="sticky top-0 z-40 border-b bg-sidebar">
      <div className="container mx-auto flex h-16 items-center justify-between gap-2 px-4">
        <Link to="/courses" className="flex items-center gap-2 font-bold">
          <GraduationCap /> LearnWise
        </Link>
        <nav aria-label="Account" className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />
          <Button variant="ghost" asChild>
            <Link to="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link to="/register">Sign up</Link>
          </Button>
        </nav>
      </div>
    </header>
    <main className="container mx-auto w-full flex-1 px-2 pt-4 md:p-4 lg:px-6 lg:pt-6">
      <Outlet />
    </main>
  </div>
);

/** The full menu for people who are signed in, and a simple header for visitors. */
export const SiteLayout = () => {
  const { data: auth, isLoading } = useIsAuthenticated();
  if (isLoading) {
    return <Loader2 className="mx-auto mt-12 animate-spin" aria-label="Loading" />;
  }
  return auth?.authenticated ? (
    <Layout>
      <Outlet />
    </Layout>
  ) : (
    <GuestLayout />
  );
};
