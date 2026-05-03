import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";
import { storage } from "./storage";
import {
  requireAdminForSection,
  requireAnyAdmin,
  requireAuth,
  requireSuperAdmin,
  toPublic,
} from "./auth";
import {
  approveAdminSchema,
  createLessonSchema,
  createUnitSchema,
  loginSchema,
  type PublicUser,
  recordProgressSchema,
  registerSchema,
  updateLessonSchema,
} from "../shared/schema";

function handleZod(err: unknown, res: Response): boolean {
  if (err instanceof ZodError) {
    res.status(400).json({ message: fromZodError(err).message });
    return true;
  }
  return false;
}

function asyncHandler<T extends (req: Request, res: Response, next: NextFunction) => Promise<unknown>>(
  fn: T,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // ---------- Auth ----------

  app.post(
    "/api/auth/register",
    asyncHandler(async (req, res) => {
      try {
        const input = registerSchema.parse(req.body);
        const user = await storage.createUser({
          username: input.username,
          password: input.password,
        });
        if (input.requestAdmin && (input.requestedDepartments?.length ?? 0) > 0) {
          await storage.createAdminRequest(user.id, input.requestedDepartments ?? []);
        }
        const pub = toPublic(user);
        await new Promise<void>((resolve, reject) => {
          req.login(pub, (err) => (err ? reject(err) : resolve()));
        });
        res.status(201).json(pub);
      } catch (err: any) {
        if (handleZod(err, res)) return;
        if (err?.status === 409) {
          res.status(409).json({ message: err.message });
          return;
        }
        throw err;
      }
    }),
  );

  app.post("/api/auth/login", (req, res, next) => {
    try {
      loginSchema.parse(req.body);
    } catch (err) {
      if (handleZod(err, res)) return;
      next(err);
      return;
    }
    passport.authenticate("local", (err: unknown, user: PublicUser | false, info: { message?: string }) => {
      if (err) {
        next(err);
        return;
      }
      if (!user) {
        res.status(401).json({ message: info?.message || "Invalid credentials" });
        return;
      }
      req.login(user, (loginErr) => {
        if (loginErr) {
          next(loginErr);
          return;
        }
        res.json(user);
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      req.session?.destroy(() => {
        res.clearCookie("connect.sid");
        res.json({ ok: true });
      });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (req.isAuthenticated && req.isAuthenticated()) {
      res.json(req.user ?? null);
      return;
    }
    res.json(null);
  });

  // ---------- Public content ----------

  app.get(
    "/api/sections",
    asyncHandler(async (_req, res) => {
      const sections = await storage.getSections();
      res.json(sections);
    }),
  );

  // ---------- Admin: lessons CRUD ----------

  app.post(
    "/api/sections/:sectionId/units",
    requireAuth,
    requireAdminForSection("sectionId"),
    asyncHandler(async (req, res) => {
      try {
        const input = createUnitSchema.parse(req.body);
        const unit = await storage.addUnit(req.params.sectionId, input);
        res.status(201).json(unit);
      } catch (err: any) {
        if (handleZod(err, res)) return;
        if (err?.status) {
          res.status(err.status).json({ message: err.message });
          return;
        }
        throw err;
      }
    }),
  );

  app.delete(
    "/api/sections/:sectionId/units/:unitId",
    requireAuth,
    requireAdminForSection("sectionId"),
    asyncHandler(async (req, res) => {
      try {
        await storage.deleteUnit(req.params.sectionId, req.params.unitId);
        res.json({ ok: true });
      } catch (err: any) {
        if (err?.status) {
          res.status(err.status).json({ message: err.message });
          return;
        }
        throw err;
      }
    }),
  );

  app.post(
    "/api/sections/:sectionId/units/:unitId/lessons",
    requireAuth,
    requireAdminForSection("sectionId"),
    asyncHandler(async (req, res) => {
      try {
        const input = createLessonSchema.parse(req.body);
        const lesson = await storage.addLesson(
          req.params.sectionId,
          req.params.unitId,
          input,
        );
        res.status(201).json(lesson);
      } catch (err: any) {
        if (handleZod(err, res)) return;
        if (err?.status) {
          res.status(err.status).json({ message: err.message });
          return;
        }
        throw err;
      }
    }),
  );

  app.put(
    "/api/sections/:sectionId/units/:unitId/lessons/:lessonId",
    requireAuth,
    requireAdminForSection("sectionId"),
    asyncHandler(async (req, res) => {
      try {
        const patch = updateLessonSchema.parse(req.body);
        const lesson = await storage.updateLesson(
          req.params.sectionId,
          req.params.unitId,
          req.params.lessonId,
          patch,
        );
        res.json(lesson);
      } catch (err: any) {
        if (handleZod(err, res)) return;
        if (err?.status) {
          res.status(err.status).json({ message: err.message });
          return;
        }
        throw err;
      }
    }),
  );

  app.delete(
    "/api/sections/:sectionId/units/:unitId/lessons/:lessonId",
    requireAuth,
    requireAdminForSection("sectionId"),
    asyncHandler(async (req, res) => {
      try {
        await storage.deleteLesson(
          req.params.sectionId,
          req.params.unitId,
          req.params.lessonId,
        );
        res.json({ ok: true });
      } catch (err: any) {
        if (err?.status) {
          res.status(err.status).json({ message: err.message });
          return;
        }
        throw err;
      }
    }),
  );

  // ---------- Progress ----------

  app.post(
    "/api/progress",
    requireAuth,
    asyncHandler(async (req, res) => {
      try {
        const input = recordProgressSchema.parse(req.body);
        const user = req.user as PublicUser;
        const entry = await storage.recordProgress(
          user.id,
          input.sectionId,
          input.unitId,
          input.lessonId,
        );
        res.status(201).json(entry);
      } catch (err) {
        if (handleZod(err, res)) return;
        throw err;
      }
    }),
  );

  app.delete(
    "/api/progress/:lessonId",
    requireAuth,
    asyncHandler(async (req, res) => {
      const user = req.user as PublicUser;
      await storage.deleteProgress(user.id, req.params.lessonId);
      res.json({ ok: true });
    }),
  );

  app.get(
    "/api/progress/me",
    requireAuth,
    asyncHandler(async (req, res) => {
      const user = req.user as PublicUser;
      const entries = await storage.getUserProgress(user.id);
      res.json(entries);
    }),
  );

  // ---------- Admin requests / management ----------

  app.get(
    "/api/admin/requests",
    requireAuth,
    requireSuperAdmin,
    asyncHandler(async (_req, res) => {
      const requests = await storage.listPendingRequests();
      const users = await storage.listUsers();
      const userById = new Map(users.map((u) => [u.id, u]));
      const enriched = requests.map((r) => ({
        ...r,
        username: userById.get(r.userId)?.username ?? "(unknown)",
      }));
      res.json(enriched);
    }),
  );

  app.post(
    "/api/admin/requests/:userId/approve",
    requireAuth,
    requireSuperAdmin,
    asyncHandler(async (req, res) => {
      try {
        const input = approveAdminSchema.parse(req.body);
        const updated = await storage.setUserRole(
          req.params.userId,
          "admin",
          input.approvedDepartments,
        );
        if (!updated) {
          res.status(404).json({ message: "User not found" });
          return;
        }
        await storage.resolveAdminRequest(req.params.userId, "approved");
        res.json(toPublic(updated));
      } catch (err) {
        if (handleZod(err, res)) return;
        throw err;
      }
    }),
  );

  app.post(
    "/api/admin/requests/:userId/reject",
    requireAuth,
    requireSuperAdmin,
    asyncHandler(async (req, res) => {
      const resolved = await storage.resolveAdminRequest(req.params.userId, "rejected");
      if (!resolved) {
        res.status(404).json({ message: "Pending request not found" });
        return;
      }
      res.json({ ok: true });
    }),
  );

  app.get(
    "/api/admin/students",
    requireAuth,
    requireAnyAdmin,
    asyncHandler(async (req, res) => {
      const caller = req.user as PublicUser;
      const students = await storage.listStudents();
      const allProgress = await storage.getAllProgress();
      const allowedSections =
        caller.role === "super_admin"
          ? null // all
          : new Set(caller.approvedDepartments);
      const filtered = allProgress.filter((p) =>
        allowedSections ? allowedSections.has(p.sectionId as any) : true,
      );
      const byUser = new Map<string, typeof filtered>();
      for (const entry of filtered) {
        if (!byUser.has(entry.userId)) byUser.set(entry.userId, []);
        byUser.get(entry.userId)!.push(entry);
      }
      const result = students.map((s) => ({
        ...s,
        progress: byUser.get(s.id) ?? [],
      }));
      res.json(result);
    }),
  );

  const httpServer = createServer(app);
  return httpServer;
}
