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
  /** Quizzes that have to be passed to finish the course. */
  quizCount: number;
  learnerCount: number;
  enrolled: boolean;
  completedCount: number;
  passedQuizCount: number;
  completedAt: string | null;
};

export type CourseDetails = CourseSummary & {
  modules: {
    id: number;
    title: string;
    lessons: { id: number; title: string; hasVideo: boolean }[];
    quizzes: { id: number; title: string }[];
  }[];
};

export type CourseCategory = { id: number; name: string; courseCount: number };

export type ClassDetails = {
  id: number;
  name: string;
  description: string;
  status: "active" | "inactive" | "archived";
  studentCount: number;
  lessonCount: number;
  /** Quizzes that have to be passed to finish the course. */
  quizCount: number;
  completedCount?: number;
  passedQuizCount?: number;
  /** Only for learners. Null when nothing is left to do. */
  nextStep?: { kind: "lesson" | "quiz"; id: number } | null;
  /** Only for learners. Stays, even if the course gets new lessons. */
  completedAt?: string | null;
  /** Only for learners. Null without a valid certificate. */
  certificateCode?: string | null;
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

export type ModuleQuiz = {
  id: number;
  title: string;
  status: "draft" | "published";
  passed?: boolean;
};

export type ModuleSummary = {
  id: number;
  title: string;
  lessons: LessonSummary[];
  quizzes: ModuleQuiz[];
};

export type ClassContent = {
  id: number;
  modules: ModuleSummary[];
  completedAt: string | null;
  /** Null without a valid certificate. */
  certificateCode?: string | null;
};

/** A row in the learner's own list, or in the admin's list of everyone's. */
export type CertificateSummary = {
  /** The same as the code. */
  id: string;
  code: string;
  learnerName: string;
  courseName: string;
  issuedAt: string;
  revokedAt: string | null;
  /** Null once the course is deleted. */
  level: CourseLevel | null;
  /** Only for admins. */
  email?: string;
};

/** What anyone with the number can see. */
export type PublicCertificate = { id: string; code: string } & (
  | { revokedAt: string }
  | {
      revokedAt: null;
      learnerName: string;
      courseName: string;
      issuedAt: string;
      isMine: boolean;
    }
);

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
  passedQuizCount: number;
  completedAt: string | null;
};

export type QuestionType = "multiple_choice" | "true_false";

export type Question = {
  id: number;
  type: QuestionType;
  prompt: string;
  points: number;
  options: string[];
  /** Position in options. Null while a learner may not see it yet. */
  correctOption: number | null;
};

export type AttemptSummary = {
  id: number;
  number: number;
  startedAt: string;
  submittedAt: string | null;
  score: number;
  points: number;
  /** Only for learners. */
  passed?: boolean;
};

export type QuizDetails = {
  id: number;
  title: string;
  instructions: string;
  /** A percentage of the points. */
  passMark: number;
  retryWaitMinutes: number;
  timeLimitMinutes: number | null;
  shuffle: boolean;
  status: "draft" | "published";
  class: { id: number; name: string };
  // Only for admins
  questions?: Question[];
  attemptCount?: number;
  // Only for learners
  questionCount?: number;
  points?: number;
  attempts?: AttemptSummary[];
  currentAttemptId?: number | null;
  canStart?: boolean;
  /** When the next attempt may start. Null if there's no wait. */
  retryAt?: string | null;
  passed?: boolean;
};

/** One attempt on the admin's results page. */
export type StudentAttempt = AttemptSummary & {
  finished: boolean;
  student: { id: string; name: string; email: string };
};

type AttemptBase = {
  id: number;
  number: number;
  startedAt: string;
  quiz: {
    id: number;
    title: string;
    instructions: string;
    classId: number;
  };
};

export type OpenAttempt = AttemptBase & {
  finished: false;
  secondsLeft: number | null;
  questions: (Pick<Question, "id" | "type" | "prompt" | "points" | "options"> & {
    choice: number | null;
  })[];
};

export type FinishedAttempt = AttemptBase & {
  finished: true;
  submittedAt: string;
  score: number;
  points: number;
  student: { id: string; name: string };
  passed: boolean;
  passMark: number;
  /** The module's lessons, for someone who didn't pass a course quiz. */
  lessonsToReview: { id: number; title: string }[];
  /** False when `questions` leaves out the correct answers. */
  showAnswers: boolean;
  questions: (Question & {
    choice: number | null;
    awarded: number;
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
    | "quiz"
    | "discussion"
    | "reply";
  /** Id of the lesson, quiz and so on that it's about. */
  refId: number;
  text: string;
  createdAt: string;
  readAt: string | null;
  class: { id: number; name: string };
};
