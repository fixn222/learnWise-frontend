import * as z from "zod";
import { DAYS_OF_WEEK } from "@/constants";

const codeSchema = z
  .string()
  .trim()
  .min(2, "Code must be at least 2 characters")
  .max(50, "Code must be at most 50 characters");

const shortDescription = z
  .string()
  .trim()
  .max(255, "Description must be at most 255 characters");

export const departmentSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(255),
  code: codeSchema,
  description: shortDescription,
});

export const subjectSchema = departmentSchema.extend({
  departmentId: z.number({ error: "Department is required" }),
});

export const userSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email address"),
  role: z.enum(["admin", "teacher", "student"]),
});

const scheduleSchema = z
  .object({
    day: z.enum(DAYS_OF_WEEK),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
  })
  .refine((s) => !s.startTime || !s.endTime || s.startTime < s.endTime, {
    path: ["endTime"],
    message: "Must be after the start time",
  });

export const classSchema = z.object({
  name: z
    .string()
    .min(2, "Course name must be at least 2 characters")
    .max(50, "Course name must be at most 50 characters"),
  description: z
    .string({ error: "Description is required" })
    .min(5, "Description must be at least 5 characters"),
  subjectId: z
    .number({ error: "Subject is required" })
    .min(1, "Subject is required"),
  // The API makes it the person creating the course when this is missing.
  teacherId: z.string().optional(),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  estimatedHours: z
    .number()
    .int("Enter a whole number of hours")
    .min(1, "Enter at least 1 hour")
    .max(1000, "Enter at most 1000 hours")
    .nullable(),
  status: z.enum(["active", "inactive", "archived"]),
  bannerUrl: z.string().nullish(),
  schedules: z.array(scheduleSchema).optional(),
});

export const lessonSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(255),
  content: z.string().max(200_000, "This lesson is too long. Split it in two."),
  videoUrl: z.string().trim(),
  links: z
    .array(
      z.object({
        title: z.string().trim().min(1, "Title is required").max(200),
        url: z.url({
          protocol: /^https?$/,
          error: "Enter a full address, starting with https://",
        }),
      })
    )
    .max(20, "A lesson can have up to 20 links"),
  status: z.enum(["draft", "published"]),
});

/** A whole number typed into a text field. */
const numberText = (min: number, max: number) =>
  z.string().refine((value) => {
    const number = Number(value);
    return /^\d+$/.test(value) && number >= min && number <= max;
  }, `Enter a whole number from ${min} to ${max}`);

const workTitle = z
  .string()
  .trim()
  .min(2, "Title must be at least 2 characters")
  .max(255);
const instructions = z.string().max(200_000, "These instructions are too long.");

export const assignmentSchema = z.object({
  title: workTitle,
  instructions,
  points: numberText(1, 1000),
  dueAt: z.string(),
  status: z.enum(["draft", "published"]),
});

export const quizSchema = z.object({
  title: workTitle,
  instructions,
  timeLimitMinutes: z.union([z.literal(""), numberText(1, 600)]),
  maxAttempts: z.union([z.literal(""), numberText(1, 100)]),
  closesAt: z.string(),
  passMark: numberText(1, 100),
  retryWaitMinutes: numberText(0, 10_080),
  shuffle: z.boolean(),
  status: z.enum(["draft", "published"]),
});
