import type { Express, Request, Response, NextFunction } from "express";
import session from "express-session";
import createMemoryStore from "memorystore";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { storage } from "./storage";
import type { Department, PublicUser, User } from "../shared/schema";

declare global {
  // Augment express's User to be our PublicUser
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/no-empty-interface
    interface User extends PublicUser {}
  }
}

const MemoryStore = createMemoryStore(session);

export function setupAuth(app: Express): void {
  const isProd = process.env.NODE_ENV === "production";
  if (isProd) {
    // Required so secure cookies work behind Render / Railway / etc. proxies
    app.set("trust proxy", 1);
  }
  app.use(
    session({
      store: new MemoryStore({ checkPeriod: 86_400_000 }),
      secret: process.env.SESSION_SECRET || "dev-secret-change-me",
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: isProd,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    }),
  );

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) return done(null, false, { message: "Invalid credentials" });
        const ok = await storage.verifyPassword(user, password);
        if (!ok) return done(null, false, { message: "Invalid credentials" });
        return done(null, toPublic(user));
      } catch (err) {
        return done(err);
      }
    }),
  );

  passport.serializeUser<string>((user, done) => {
    done(null, (user as PublicUser).id);
  });

  passport.deserializeUser<string>(async (id, done) => {
    try {
      const user = await storage.getUserById(id);
      if (!user) return done(null, false);
      done(null, toPublic(user));
    } catch (err) {
      done(err as Error);
    }
  });

  app.use(passport.initialize());
  app.use(passport.session());
}

export function toPublic(user: User): PublicUser {
  const { passwordHash: _ph, salt: _s, ...pub } = user;
  return pub;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (req.isAuthenticated && req.isAuthenticated() && req.user) {
    next();
    return;
  }
  res.status(401).json({ message: "Authentication required" });
}

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction): void {
  if (req.user && (req.user as PublicUser).role === "super_admin") {
    next();
    return;
  }
  res.status(403).json({ message: "Super admin only" });
}

export function requireAdminForSection(sectionParam = "sectionId") {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as PublicUser | undefined;
    if (!user) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }
    if (user.role === "super_admin") {
      next();
      return;
    }
    const sectionId = req.params[sectionParam] as Department | undefined;
    if (
      user.role === "admin" &&
      sectionId &&
      user.approvedDepartments.includes(sectionId as Department)
    ) {
      next();
      return;
    }
    res.status(403).json({ message: "Not authorized for this department" });
  };
}

export function requireAnyAdmin(req: Request, res: Response, next: NextFunction): void {
  const user = req.user as PublicUser | undefined;
  if (user && (user.role === "admin" || user.role === "super_admin")) {
    next();
    return;
  }
  res.status(403).json({ message: "Admin only" });
}
