import { lazy, Suspense } from "react";
import { type HttpError, Authenticated, CanAccess, Refine } from "@refinedev/core";
import { DevtoolsPanel, DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";

import routerProvider, {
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
import Home, { StartPage } from "./pages/home.tsx";
import CourseList from "./pages/courses/list.tsx";
import CourseShow from "./pages/courses/show.tsx";
import CertificatesList from "./pages/certificates/list.tsx";
import CertificateShow from "./pages/certificates/show.tsx";
import { Award, BookOpen, Building2, CalendarDays, CircleHelp, Compass, GraduationCap, Users } from "lucide-react";
import { SiteLayout } from "./components/site-layout";
import SubjectsList from "./pages/subjects/list.tsx";
import { SubjectCreate, SubjectEdit } from "./pages/subjects/form.tsx";
import DepartmentsList from "./pages/departments/list.tsx";
import {
  DepartmentCreate,
  DepartmentEdit,
} from "./pages/departments/form.tsx";
import UsersList from "./pages/users/list.tsx";
import { UserCreate, UserEdit } from "./pages/users/form.tsx";
import ClassesList from "./pages/classes/list.tsx";
import LessonShow from "./pages/lessons/show.tsx";
import AssignmentShow from "./pages/assignments/show.tsx";
import QuizShow from "./pages/quizzes/show.tsx";
import AttemptShow from "./pages/quizzes/attempt.tsx";
import CalendarPage from "./pages/calendar/index.tsx";
import DiscussionShow from "./pages/discussions/show.tsx";
import Notifications from "./pages/notifications/list.tsx";
import QuestionBank from "./pages/questions/list.tsx";
import ClassShow from "./pages/classes/show.tsx";
import { ClassCreate, ClassEdit } from "./pages/classes/form.tsx";
import ResetPassword from "./pages/auth/reset-password.tsx";
import VerifyEmail from "./pages/auth/verify-email.tsx";
import { SignInForm } from "./components/refine-ui/form/sign-in-form";
import { SignUpForm } from "./components/refine-ui/form/sign-up-form";
import { ForgotPasswordForm } from "./components/refine-ui/form/forgot-password-form";
import { ErrorComponent } from "./components/refine-ui/layout/error-component";

/** Asking again won't help if the server said no, e.g. 403 or 404. */
const retry = (failures: number, error: unknown) => {
  const status = Number((error as Partial<HttpError>)?.statusCode);
  return !(status >= 400 && status < 500) && failures < 3;
};

const guard = (resource: string, action: string, page: React.ReactNode) => (
  <CanAccess
    resource={resource}
    action={action}
    fallback={<p>You don't have permission to view this page.</p>}
  >
    {page}
  </CanAccess>
);

// The text editor is large, so these pages only load when needed.
const LessonEdit = lazy(() => import("./pages/lessons/edit.tsx"));
const AssignmentEdit = lazy(() => import("./pages/assignments/edit.tsx"));
const QuizEdit = lazy(() => import("./pages/quizzes/edit.tsx"));

const editor = (page: React.ReactNode) =>
  guard("classes", "edit", <Suspense fallback={<p>Loading...</p>}>{page}</Suspense>);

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
                reactQuery: {
                  clientConfig: { defaultOptions: { queries: { retry } } },
                },
              }}
              resources={[
                {
                  name: "courses",
                  list: "/courses",
                  show: "/courses/:id",
                  meta: { label: "Explore", icon: <Compass /> },
                },
                {
                  name: "departments",
                  list: "/departments",
                  create: "/departments/create",
                  edit: "/departments/edit/:id",
                  meta: { label: "Departments", icon: <Building2 /> },
                },
                {
                  name: "subjects",
                  list: "/subjects",
                  create: "/subjects/create",
                  edit: "/subjects/edit/:id",
                  meta: { label: "Subjects", icon: <BookOpen /> },
                },
                {
                  name: "classes",
                  list: "/classes",
                  create: "/classes/create",
                  edit: "/classes/edit/:id",
                  show: "/classes/show/:id",
                  meta: { label: "Courses", icon: <GraduationCap /> },
                },
                {
                  name: "certificates",
                  list: "/certificates",
                  meta: { label: "Certificates", icon: <Award /> },
                },
                {
                  name: "calendar",
                  list: "/calendar",
                  meta: { label: "Calendar", icon: <CalendarDays /> },
                },
                {
                  name: "questions",
                  list: "/question-bank",
                  meta: { label: "Question bank", icon: <CircleHelp /> },
                },
                {
                  name: "users",
                  list: "/users",
                  create: "/users/create",
                  edit: "/users/edit/:id",
                  meta: { label: "Users", icon: <Users /> },
                },
              ]}
            >
              <Routes >
                <Route path="/" element={<Home />} />

                <Route element={<SiteLayout />}>
                  {/* Open to everyone */}
                  <Route path="courses" element={<CourseList />} />
                  <Route path="courses/:id" element={<CourseShow />} />
                  <Route path="certificates/:code" element={<CertificateShow />} />

                  <Route
                    element={
                      <Authenticated key="app">
                        <Outlet />
                      </Authenticated>
                    }
                  >

                    <Route path="departments">
                      <Route
                        index
                        element={guard("departments", "list", <DepartmentsList />)}
                      />
                      <Route
                        path="create"
                        element={guard("departments", "create", <DepartmentCreate />)}
                      />
                      <Route
                        path="edit/:id"
                        element={guard("departments", "edit", <DepartmentEdit />)}
                      />
                    </Route>
                    <Route path="subjects">
                      <Route
                        index
                        element={guard("subjects", "list", <SubjectsList />)}
                      />
                      <Route
                        path="create"
                        element={guard("subjects", "create", <SubjectCreate />)}
                      />
                      <Route
                        path="edit/:id"
                        element={guard("subjects", "edit", <SubjectEdit />)}
                      />
                    </Route>
                    <Route path="classes">
                      <Route
                        index
                        element={guard("classes", "list", <ClassesList />)}
                      />
                      <Route
                        path="create"
                        element={guard("classes", "create", <ClassCreate />)}
                      />
                      <Route
                        path="edit/:id"
                        element={guard("classes", "edit", <ClassEdit />)}
                      />
                      <Route path="show/:id" element={<ClassShow />} />
                    </Route>
                    <Route
                      path="certificates"
                      element={guard("certificates", "list", <CertificatesList />)}
                    />
                    <Route path="lessons/:id" element={<LessonShow />} />
                    <Route path="lessons/:id/edit" element={editor(<LessonEdit />)} />
                    <Route path="assignments/:id" element={<AssignmentShow />} />
                    <Route
                      path="assignments/:id/edit"
                      element={editor(<AssignmentEdit />)}
                    />
                    <Route path="quizzes/:id" element={<QuizShow />} />
                    <Route path="quizzes/:id/edit" element={editor(<QuizEdit />)} />
                    <Route path="discussions/:id" element={<DiscussionShow />} />
                    <Route path="notifications" element={<Notifications />} />
                    <Route path="calendar" element={<CalendarPage />} />
                    <Route path="attempts/:id" element={<AttemptShow />} />
                    <Route
                      path="question-bank"
                      element={guard("questions", "list", <QuestionBank />)}
                    />
                    <Route path="users">
                      <Route
                        index
                        element={guard("users", "list", <UsersList />)}
                      />
                      <Route
                        path="create"
                        element={guard("users", "create", <UserCreate />)}
                      />
                      <Route
                        path="edit/:id"
                        element={guard("users", "edit", <UserEdit />)}
                      />
                    </Route>

                    <Route path="*" element={<ErrorComponent />} />
                  </Route>
                </Route>

                <Route
                  element={
                    <Authenticated key="guest" fallback={<Outlet />}>
                      <StartPage />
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
