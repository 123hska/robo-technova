import { z } from "zod";

export const departmentSchema = z.enum(["software", "hardware", "business"]);
export type Department = z.infer<typeof departmentSchema>;

export const roleSchema = z.enum(["super_admin", "admin", "student"]);
export type Role = z.infer<typeof roleSchema>;

export const difficultySchema = z.enum(["Beginner", "Intermediate", "Advanced"]);
export type Difficulty = z.infer<typeof difficultySchema>;

export const userSchema = z.object({
  id: z.string(),
  username: z.string().min(3).max(40),
  passwordHash: z.string(),
  salt: z.string(),
  role: roleSchema,
  approvedDepartments: z.array(departmentSchema),
  createdAt: z.string(),
});
export type User = z.infer<typeof userSchema>;

export const publicUserSchema = userSchema.omit({ passwordHash: true, salt: true });
export type PublicUser = z.infer<typeof publicUserSchema>;

export const registerSchema = z.object({
  username: z.string().min(3).max(40).regex(/^[a-zA-Z0-9_.-]+$/, "Letters, numbers, _, ., - only"),
  password: z.string().min(6).max(200),
  requestAdmin: z.boolean().optional().default(false),
  requestedDepartments: z.array(departmentSchema).optional().default([]),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const adminRequestSchema = z.object({
  userId: z.string(),
  requestedDepartments: z.array(departmentSchema),
  status: z.enum(["pending", "approved", "rejected"]),
  requestedAt: z.string(),
  resolvedAt: z.string().optional(),
});
export type AdminRequest = z.infer<typeof adminRequestSchema>;

export const approveAdminSchema = z.object({
  approvedDepartments: z.array(departmentSchema).min(1),
});
export type ApproveAdminInput = z.infer<typeof approveAdminSchema>;

export const progressEntrySchema = z.object({
  userId: z.string(),
  sectionId: z.string(),
  unitId: z.string(),
  lessonId: z.string(),
  completedAt: z.string(),
});
export type ProgressEntry = z.infer<typeof progressEntrySchema>;

export const recordProgressSchema = z.object({
  sectionId: z.string(),
  unitId: z.string(),
  lessonId: z.string(),
});
export type RecordProgressInput = z.infer<typeof recordProgressSchema>;

const slugSchema = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens");

export const createUnitSchema = z.object({
  id: slugSchema,
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(500),
  difficulty: difficultySchema,
});
export type CreateUnitInput = z.infer<typeof createUnitSchema>;

export const createLessonSchema = z.object({
  id: slugSchema,
  title: z.string().min(1).max(160),
  description: z.string().min(1).max(500),
  content: z.string().min(1),
  readTime: z.string().min(1).max(40),
  difficulty: difficultySchema,
});
export type CreateLessonInput = z.infer<typeof createLessonSchema>;

export const updateLessonSchema = createLessonSchema.omit({ id: true }).partial();
export type UpdateLessonInput = z.infer<typeof updateLessonSchema>;
