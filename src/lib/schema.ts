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
    .min(2, "Class name must be at least 2 characters")
    .max(50, "Class name must be at most 50 characters"),
  description: z
    .string({ error: "Description is required" })
    .min(5, "Description must be at least 5 characters"),
  subjectId: z
    .number({ error: "Subject is required" })
    .min(1, "Subject is required"),
  teacherId: z
    .string({ error: "Teacher is required" })
    .min(1, "Teacher is required"),
  capacity: z
    .number({ error: "Capacity is required" })
    .min(1, "Capacity must be at least 1"),
  status: z.enum(["active", "inactive", "archived"]),
  bannerUrl: z.string().nullish(),
  bannerCldPubId: z.string().nullish(),
  schedules: z.array(scheduleSchema).optional(),
});
