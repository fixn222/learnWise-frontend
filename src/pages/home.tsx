import { useIsAuthenticated } from "@refinedev/core";
import { Navigate } from "react-router";
import { rememberedCourse } from "@/lib/return-to";

/**
 * Sends someone who is signed in to the course they signed up for, or else to all courses.
 * It must not check the session itself: <Authenticated> removes its children during a check,
 * so the two would restart each other forever.
 */
export const StartPage = () => (
  <Navigate to={rememberedCourse() ?? "/courses"} replace />
);

const Home = () => {
  const { data: auth, isLoading } = useIsAuthenticated();
  if (isLoading) return null;
  return auth?.authenticated ? <StartPage /> : <Navigate to="/courses" replace />;
};

export default Home;
