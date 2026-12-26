import { Authenticated, CanAccess, Refine } from "@refinedev/core";
import { DevtoolsPanel, DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";

import routerProvider, {
  NavigateToResource,
  DocumentTitleHandler,
  UnsavedChangesNotifier,
} from "@refinedev/react-router";
import { BrowserRouter, Outlet, Route, Routes } from "react-router";
import "./App.css";
import { Toaster } from "./components/refine-ui/notification/toaster";
import { useNotificationProvider } from "./components/refine-ui/notification/use-notification-provider";
import { ThemeProvider } from "./components/refine-ui/theme/theme-provider";
import { dataProvider } from "./providers/data.ts";
import { authProvider } from "./providers/auth.ts";
import { accessControlProvider } from "./providers/access-control.ts";
import DashBoard from "./pages/DashBoard.tsx";
import { BookOpen, GraduationCap, Home } from "lucide-react";
import { Layout } from "./components/refine-ui/layout/layout";
import SubjectsList from "./pages/subjects/list.tsx";
import SubjectsCreate from "./pages/subjects/Create.tsx";
import ClassesList from "./pages/classes/list.tsx";
import Create from "./pages/classes/Create.tsx";
import ResetPassword from "./pages/auth/reset-password.tsx";
import VerifyEmail from "./pages/auth/verify-email.tsx";
import { SignInForm } from "./components/refine-ui/form/sign-in-form";
import { SignUpForm } from "./components/refine-ui/form/sign-up-form";
import { ForgotPasswordForm } from "./components/refine-ui/form/forgot-password-form";
import { ErrorComponent } from "./components/refine-ui/layout/error-component";

const creatable = (resource: string, page: React.ReactNode) => (
  <CanAccess
    resource={resource}
    action="create"
    fallback={<p>You don't have permission to view this page.</p>}
  >
    {page}
  </CanAccess>
);

/**
 * Main application component that configures providers, resources, theming, devtools, and routing for the app.
 *
 * Renders the Refine application shell with data and notification providers, keyboard navigation (Kbar), devtools,
 * global UI helpers (toaster, unsaved-changes notifier, document title handler), and the nested route structure.
 *
 * @returns The root React element that mounts the application and its routes.
 */
function App() {
  return (
    <BrowserRouter>
      <RefineKbarProvider>
        <ThemeProvider>
          <DevtoolsProvider>
            <Refine
              dataProvider={dataProvider}
              authProvider={authProvider}
              accessControlProvider={accessControlProvider}
              notificationProvider={useNotificationProvider()}
              routerProvider={routerProvider}
              options={{
                syncWithLocation: true,
                warnWhenUnsavedChanges: true,
                title: { text: "LearnWise", icon: <GraduationCap /> },
                projectId: "8Pyn43-USmja7-hOGJKR",
              }}
              resources={[
                {
                  name: "dashboard",

                  list: "/",

                  meta: { label: "Home", icon: <Home /> },
                },
                {
                  name: 'subjects',
                  list: '/subjects',
                  create: '/subjects/create',
                  meta: { label: 'Subjects', icon: <BookOpen /> }
                },
                {
                  name: 'classes',
                  list: '/classes',
                  create: '/classes/create',
                  meta: { label: 'Classes', icon: <GraduationCap /> }
                },
              ]}
            >
              <Routes >
                <Route
                  element={
                    <Authenticated key="app">
                      <Layout>
                        <Outlet />
                      </Layout>
                    </Authenticated>
                  }
                >

                  <Route path="/" element={<DashBoard />} />

                  <Route path="subjects">
                    <Route index element={<SubjectsList />} />
                    <Route path="create" element={creatable("subjects", <SubjectsCreate />)} />
                  </Route>
                  <Route path="classes">
                    <Route index element={<ClassesList />} />
                    <Route path="create" element={creatable("classes", <Create />)} />
                  </Route>

                  <Route path="*" element={<ErrorComponent />} />
                </Route>

                <Route
                  element={
                    <Authenticated key="guest" fallback={<Outlet />}>
                      <NavigateToResource resource="dashboard" />
                    </Authenticated>
                  }
                >
                  <Route path="/login" element={<SignInForm />} />
                  <Route path="/register" element={<SignUpForm />} />
                  <Route
                    path="/forgot-password"
                    element={<ForgotPasswordForm />}
                  />
                </Route>

                {/* Reached from emailed links, whether or not someone is signed in */}
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify-email" element={<VerifyEmail />} />

              </Routes>
              <Toaster />
              <RefineKbar />
              <UnsavedChangesNotifier />
              <DocumentTitleHandler />
            </Refine>
            <DevtoolsPanel />
          </DevtoolsProvider>
        </ThemeProvider>
      </RefineKbarProvider>
    </BrowserRouter>
  );
}

export default App;
