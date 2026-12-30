import type { DAYS_OF_WEEK } from "@/constants";

export type Subject = {
  id: number;
  name: string;
  code: string;
  description: string | null;
  departmentId: number;
  department?: Department;
  createdAt?: string;
};

export type ListResponse<T = unknown> = {
  data?: T[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type CreateResponse<T = unknown> = {
  data?: T;
};

export type GetOneResponse<T = unknown> = {
  data?: T;
};

export enum UserRole {
  STUDENT = "student",
  TEACHER = "teacher",
  ADMIN = "admin",
}

export type User = {
  id: string;
  createdAt: string;
  updatedAt: string;
  email: string;
  name: string;
  role: UserRole;
  emailVerified: boolean;
  image?: string;
  imageCldPubId?: string;
  department?: string;
};

export type Schedule = {
  day: (typeof DAYS_OF_WEEK)[number];
  startTime: string;
  endTime: string;
};

export type Department = {
  id: number;
  name: string;
  code: string;
  description: string | null;
  subjectCount?: number;
};

export type CourseLevel = "beginner" | "intermediate" | "advanced";

/** A course as everyone sees it, signed in or not. */
export type CourseSummary = {
  id: number;
  name: string;
  description: string;
  bannerUrl: string | null;
  level: CourseLevel;
  estimatedHours: number | null;
  category: { id: number; name: string };
  lessonCount: number;
  learnerCount: number;
  enrolled: boolean;
  completedCount: number;
};

export type CourseDetails = CourseSummary & {
  modules: {
    id: number;
    title: string;
    lessons: { id: number; title: string; hasVideo: boolean }[];
  }[];
};

export type CourseCategory = { id: number; name: string; courseCount: number };

export type ClassDetails = {
  id: number;
  name: string;
  description: string;
  status: "active" | "inactive" | "archived";
  capacity: number;
  studentCount: number;
  lessonCount: number;
  completedCount?: number;
  /** Only for learners. Null when they've completed every lesson. */
  nextLessonId?: number | null;
  /** In the public catalogue since then. Null when hidden. */
  publishedAt: string | null;
  level: CourseLevel;
  estimatedHours: number | null;
  subjectId: number;
  teacherId: string;
  bannerUrl?: string | null;
  subject?: Subject;
  teacher?: User;
  department?: Department;
  schedules: Schedule[];
  inviteCode?: string;
};

export type SignUpPayload = {
  email: string;
  name: string;
  password: string;
  image?: string;
  imageCldPubId?: string;
  role: UserRole;
};

export type LessonSummary = {
  id: number;
  title: string;
  status: "draft" | "published";
  completed?: boolean;
};

export type ModuleSummary = {
  id: number;
  title: string;
  lessons: LessonSummary[];
};

export type ClassContent = { id: number; modules: ModuleSummary[] };

export type StoredFile = { id: number; name: string; size: number };

export type LessonDetails = {
  id: number;
  title: string;
  /** HTML, already cleaned by the API. */
  content: string;
  videoUrl: string | null;
  videoEmbedUrl: string | null;
  links: { title: string; url: string }[];
  status: "draft" | "published";
  files: StoredFile[];
  module: { id: number; title: string };
  class: { id: number; name: string };
  completed: boolean;
};

export type EnrolledStudent = Pick<User, "id" | "name" | "email"> & {
  completedCount: number;
};

export type Work = {
  /** Unique across assignments and quizzes, unlike the id. */
  key: string;
  kind: "assignment" | "quiz";
  id: number;
  title: string;
  points: number;
  dueAt: string | null;
};

export type Grade = {
  status: "todo" | "missing" | "submitted" | "graded";
  score: number | null;
  late: boolean;
};

export type StudentWork = Work & Grade;

export type StaffWork = Omit<Work, "points"> & {
  points: number | null;
  draft: boolean;
  handedIn: number;
  toMark: number;
};

export type ClassGrades = {
  id: number;
  work: Work[];
  students: {
    id: string;
    name: string;
    email: string;
    average: number | null;
    /** By the key of the work. */
    grades: Record<string, Grade>;
  }[];
};

export type AssignmentDetails = {
  id: number;
  title: string;
  /** HTML, already cleaned by the API. */
  instructions: string;
  points: number;
  dueAt: string | null;
  status: "draft" | "published";
  files: StoredFile[];
  class: { id: number; name: string };
  /** Only for students. Null until they save something. */
  submission?: {
    content: string;
    submittedAt: string | null;
    grade: number | null;
    feedback: string;
    late: boolean;
    files: StoredFile[];
  } | null;
};

/** One student's row on the teacher's grading page. */
export type StudentSubmission = {
  id: string;
  name: string;
  email: string;
  submittedAt: string | null;
  late: boolean;
  content: string;
  grade: number | null;
  feedback: string;
  files: StoredFile[];
};

export type QuestionType = "multiple_choice" | "true_false" | "short_answer";

export type Question = {
  id: number;
  type: QuestionType;
  prompt: string;
  points: number;
  options: string[];
  /** Position in options. Null for short answers. */
  correctOption: number | null;
  sampleAnswer: string | null;
};

export type AttemptSummary = {
  id: number;
  number: number;
  startedAt: string;
  submittedAt: string | null;
  score: number;
  points: number;
  /** Short answers the teacher still has to mark. */
  toMark: number;
};

export type QuizDetails = {
  id: number;
  title: string;
  instructions: string;
  timeLimitMinutes: number | null;
  maxAttempts: number | null;
  closesAt: string | null;
  closed: boolean;
  shuffle: boolean;
  status: "draft" | "published";
  class: { id: number; name: string };
  // Only for staff
  questions?: Question[];
  attemptCount?: number;
  // Only for students
  questionCount?: number;
  points?: number;
  attempts?: AttemptSummary[];
  currentAttemptId?: number | null;
  canStart?: boolean;
};

/** One attempt on the teacher's results page. */
export type StudentAttempt = AttemptSummary & {
  finished: boolean;
  student: { id: string; name: string; email: string };
};

type AttemptBase = {
  id: number;
  number: number;
  startedAt: string;
  quiz: { id: number; title: string; instructions: string; classId: number };
};

export type OpenAttempt = AttemptBase & {
  finished: false;
  secondsLeft: number | null;
  questions: (Pick<Question, "id" | "type" | "prompt" | "points" | "options"> & {
    choice: number | null;
    text: string | null;
  })[];
};

export type FinishedAttempt = AttemptBase & {
  finished: true;
  submittedAt: string;
  score: number;
  points: number;
  toMark: number;
  student: { id: string; name: string };
  showAnswers: boolean;
  /** Empty when the answers can't be shown yet. */
  questions: (Question & {
    choice: number | null;
    text: string | null;
    awarded: number;
    needsMarking: boolean;
  })[];
};

export type Attempt = OpenAttempt | FinishedAttempt;

/** Null when the author's account was deleted. */
export type Author = { id: string; name: string; role: UserRole } | null;

export type Announcement = {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  editedAt: string | null;
  author: Author;
};

export type Discussion = Announcement & {
  /** Only staff can post in a locked discussion. */
  locked: boolean;
  lastPostAt: string;
};

export type DiscussionSummary = Discussion & { replyCount: number };

export type DiscussionDetails = Discussion & {
  class: { id: number; name: string };
};

export type Reply = Omit<Announcement, "title">;

export type Notification = {
  id: number;
  kind:
    | "announcement"
    | "lesson"
    | "assignment"
    | "quiz"
    | "assignment_grade"
    | "quiz_grade"
    | "assignment_due"
    | "quiz_due"
    | "discussion"
    | "reply";
  /** Id of the lesson, quiz and so on that it's about. */
  refId: number;
  text: string;
  dueAt: string | null;
  createdAt: string;
  readAt: string | null;
  class: { id: number; name: string };
};

export type CalendarMonth = {
  /** For example 2026-12. */
  id: string;
  classes: { id: number; name: string; schedules: Schedule[] }[];
  deadlines: {
    kind: Work["kind"];
    id: number;
    title: string;
    dueAt: string;
    draft: boolean;
    classId: number;
  }[];
};
