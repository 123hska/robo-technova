import { promises as fs } from "fs";
import path from "path";
import { randomUUID, randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { promisify } from "util";
import {
  type AdminRequest,
  type CreateLessonInput,
  type CreateUnitInput,
  type Department,
  type ProgressEntry,
  type PublicUser,
  type UpdateLessonInput,
  type User,
} from "../shared/schema";
import { seedSections, type Lesson, type Section, type Unit } from "../shared/seed-content";

const scrypt = promisify(scryptCb) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

const DATA_DIR = path.resolve(
  process.env.DATA_DIR || path.join(process.cwd(), "data"),
);
const USERS_FILE = path.join(DATA_DIR, "users.json");
const LESSONS_FILE = path.join(DATA_DIR, "lessons.json");
const PROGRESS_FILE = path.join(DATA_DIR, "progress.json");
const REQUESTS_FILE = path.join(DATA_DIR, "admin-requests.json");

type UsersFile = { users: User[] };
type LessonsFile = { sections: Section[] };
type ProgressFile = { entries: ProgressEntry[] };
type RequestsFile = { requests: AdminRequest[] };

function publicUser(user: User): PublicUser {
  const { passwordHash: _ph, salt: _s, ...pub } = user;
  return pub;
}

async function ensureDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const text = await fs.readFile(file, "utf8");
    return JSON.parse(text) as T;
  } catch (err: any) {
    if (err && err.code === "ENOENT") return fallback;
    throw err;
  }
}

async function atomicWriteJson(file: string, data: unknown): Promise<void> {
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, file);
}

class FileMutex {
  private chains = new Map<string, Promise<unknown>>();
  run<T>(file: string, fn: () => Promise<T>): Promise<T> {
    const previous = this.chains.get(file) ?? Promise.resolve();
    const next = previous.then(fn, fn);
    this.chains.set(
      file,
      next.catch(() => undefined),
    );
    return next;
  }
}

export class JsonStorage {
  private mutex = new FileMutex();
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    await ensureDir();

    await this.mutex.run(LESSONS_FILE, async () => {
      const existing = await readJson<LessonsFile | null>(LESSONS_FILE, null);
      if (!existing) {
        await atomicWriteJson(LESSONS_FILE, { sections: seedSections } satisfies LessonsFile);
      }
    });
    await this.mutex.run(USERS_FILE, async () => {
      const existing = await readJson<UsersFile | null>(USERS_FILE, null);
      if (!existing) await atomicWriteJson(USERS_FILE, { users: [] } satisfies UsersFile);
    });
    await this.mutex.run(PROGRESS_FILE, async () => {
      const existing = await readJson<ProgressFile | null>(PROGRESS_FILE, null);
      if (!existing) await atomicWriteJson(PROGRESS_FILE, { entries: [] } satisfies ProgressFile);
    });
    await this.mutex.run(REQUESTS_FILE, async () => {
      const existing = await readJson<RequestsFile | null>(REQUESTS_FILE, null);
      if (!existing)
        await atomicWriteJson(REQUESTS_FILE, { requests: [] } satisfies RequestsFile);
    });

    const superAdminUsername = process.env.SUPER_ADMIN_USERNAME?.trim();
    if (superAdminUsername) {
      await this.mutex.run(USERS_FILE, async () => {
        const file = await readJson<UsersFile>(USERS_FILE, { users: [] });
        const target = file.users.find((u) => u.username === superAdminUsername);
        if (target && target.role !== "super_admin") {
          target.role = "super_admin";
          target.approvedDepartments = ["software", "hardware", "business"];
          await atomicWriteJson(USERS_FILE, file);
        }
      });
    }

    this.initialized = true;
  }

  // ---------- Users ----------

  async getUserById(id: string): Promise<User | undefined> {
    const file = await readJson<UsersFile>(USERS_FILE, { users: [] });
    return file.users.find((u) => u.id === id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const file = await readJson<UsersFile>(USERS_FILE, { users: [] });
    return file.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  }

  async listUsers(): Promise<PublicUser[]> {
    const file = await readJson<UsersFile>(USERS_FILE, { users: [] });
    return file.users.map(publicUser);
  }

  async listStudents(): Promise<PublicUser[]> {
    const file = await readJson<UsersFile>(USERS_FILE, { users: [] });
    return file.users.filter((u) => u.role === "student").map(publicUser);
  }

  async createUser(args: { username: string; password: string }): Promise<User> {
    return this.mutex.run(USERS_FILE, async () => {
      const file = await readJson<UsersFile>(USERS_FILE, { users: [] });
      if (
        file.users.some((u) => u.username.toLowerCase() === args.username.toLowerCase())
      ) {
        throw Object.assign(new Error("Username already taken"), { status: 409 });
      }

      const salt = randomBytes(16);
      const hash = await scrypt(args.password, salt, 64);
      const superAdminUsername = process.env.SUPER_ADMIN_USERNAME?.trim();
      const isSuperAdmin =
        !!superAdminUsername &&
        superAdminUsername.toLowerCase() === args.username.toLowerCase();

      const user: User = {
        id: randomUUID(),
        username: args.username,
        passwordHash: hash.toString("hex"),
        salt: salt.toString("hex"),
        role: isSuperAdmin ? "super_admin" : "student",
        approvedDepartments: isSuperAdmin ? ["software", "hardware", "business"] : [],
        createdAt: new Date().toISOString(),
      };
      file.users.push(user);
      await atomicWriteJson(USERS_FILE, file);
      return user;
    });
  }

  async verifyPassword(user: User, password: string): Promise<boolean> {
    const salt = Buffer.from(user.salt, "hex");
    const expected = Buffer.from(user.passwordHash, "hex");
    const actual = await scrypt(password, salt, expected.length);
    if (actual.length !== expected.length) return false;
    return timingSafeEqual(actual, expected);
  }

  async setUserRole(
    userId: string,
    role: User["role"],
    approvedDepartments: Department[],
  ): Promise<User | undefined> {
    return this.mutex.run(USERS_FILE, async () => {
      const file = await readJson<UsersFile>(USERS_FILE, { users: [] });
      const user = file.users.find((u) => u.id === userId);
      if (!user) return undefined;
      user.role = role;
      user.approvedDepartments = approvedDepartments;
      await atomicWriteJson(USERS_FILE, file);
      return user;
    });
  }

  // ---------- Admin Requests ----------

  async createAdminRequest(
    userId: string,
    requestedDepartments: Department[],
  ): Promise<AdminRequest> {
    return this.mutex.run(REQUESTS_FILE, async () => {
      const file = await readJson<RequestsFile>(REQUESTS_FILE, { requests: [] });
      file.requests = file.requests.filter(
        (r) => !(r.userId === userId && r.status === "pending"),
      );
      const req: AdminRequest = {
        userId,
        requestedDepartments,
        status: "pending",
        requestedAt: new Date().toISOString(),
      };
      file.requests.push(req);
      await atomicWriteJson(REQUESTS_FILE, file);
      return req;
    });
  }

  async listPendingRequests(): Promise<AdminRequest[]> {
    const file = await readJson<RequestsFile>(REQUESTS_FILE, { requests: [] });
    return file.requests.filter((r) => r.status === "pending");
  }

  async resolveAdminRequest(
    userId: string,
    status: "approved" | "rejected",
  ): Promise<AdminRequest | undefined> {
    return this.mutex.run(REQUESTS_FILE, async () => {
      const file = await readJson<RequestsFile>(REQUESTS_FILE, { requests: [] });
      const req = file.requests.find((r) => r.userId === userId && r.status === "pending");
      if (!req) return undefined;
      req.status = status;
      req.resolvedAt = new Date().toISOString();
      await atomicWriteJson(REQUESTS_FILE, file);
      return req;
    });
  }

  // ---------- Lessons / Sections / Units ----------

  async getSections(): Promise<Section[]> {
    const file = await readJson<LessonsFile>(LESSONS_FILE, { sections: seedSections });
    return file.sections;
  }

  private async withSections<T>(fn: (sections: Section[]) => Promise<T> | T): Promise<T> {
    return this.mutex.run(LESSONS_FILE, async () => {
      const file = await readJson<LessonsFile>(LESSONS_FILE, { sections: seedSections });
      const result = await fn(file.sections);
      await atomicWriteJson(LESSONS_FILE, file);
      return result;
    });
  }

  async addUnit(sectionId: string, input: CreateUnitInput): Promise<Unit> {
    return this.withSections(async (sections) => {
      const section = sections.find((s) => s.id === sectionId);
      if (!section) throw Object.assign(new Error("Section not found"), { status: 404 });
      if (section.units.some((u) => u.id === input.id)) {
        throw Object.assign(new Error("Unit id already exists"), { status: 409 });
      }
      const unit: Unit = {
        id: input.id,
        title: input.title,
        description: input.description,
        difficulty: input.difficulty,
        lessonCount: 0,
        lessons: [],
      };
      section.units.push(unit);
      return unit;
    });
  }

  async deleteUnit(sectionId: string, unitId: string): Promise<void> {
    await this.withSections(async (sections) => {
      const section = sections.find((s) => s.id === sectionId);
      if (!section) throw Object.assign(new Error("Section not found"), { status: 404 });
      const idx = section.units.findIndex((u) => u.id === unitId);
      if (idx === -1) throw Object.assign(new Error("Unit not found"), { status: 404 });
      section.units.splice(idx, 1);
    });
  }

  async addLesson(
    sectionId: string,
    unitId: string,
    input: CreateLessonInput,
  ): Promise<Lesson> {
    return this.withSections(async (sections) => {
      const section = sections.find((s) => s.id === sectionId);
      if (!section) throw Object.assign(new Error("Section not found"), { status: 404 });
      const unit = section.units.find((u) => u.id === unitId);
      if (!unit) throw Object.assign(new Error("Unit not found"), { status: 404 });
      if (unit.lessons.some((l) => l.id === input.id)) {
        throw Object.assign(new Error("Lesson id already exists"), { status: 409 });
      }
      const order = unit.lessons.length
        ? Math.max(...unit.lessons.map((l) => l.order)) + 1
        : 1;
      const lesson: Lesson = {
        id: input.id,
        title: input.title,
        description: input.description,
        content: input.content,
        readTime: input.readTime,
        difficulty: input.difficulty,
        order,
      };
      unit.lessons.push(lesson);
      unit.lessonCount = unit.lessons.length;
      return lesson;
    });
  }

  async updateLesson(
    sectionId: string,
    unitId: string,
    lessonId: string,
    patch: UpdateLessonInput,
  ): Promise<Lesson> {
    return this.withSections(async (sections) => {
      const section = sections.find((s) => s.id === sectionId);
      if (!section) throw Object.assign(new Error("Section not found"), { status: 404 });
      const unit = section.units.find((u) => u.id === unitId);
      if (!unit) throw Object.assign(new Error("Unit not found"), { status: 404 });
      const lesson = unit.lessons.find((l) => l.id === lessonId);
      if (!lesson) throw Object.assign(new Error("Lesson not found"), { status: 404 });
      Object.assign(lesson, patch);
      return lesson;
    });
  }

  async deleteLesson(
    sectionId: string,
    unitId: string,
    lessonId: string,
  ): Promise<void> {
    await this.withSections(async (sections) => {
      const section = sections.find((s) => s.id === sectionId);
      if (!section) throw Object.assign(new Error("Section not found"), { status: 404 });
      const unit = section.units.find((u) => u.id === unitId);
      if (!unit) throw Object.assign(new Error("Unit not found"), { status: 404 });
      const idx = unit.lessons.findIndex((l) => l.id === lessonId);
      if (idx === -1) throw Object.assign(new Error("Lesson not found"), { status: 404 });
      unit.lessons.splice(idx, 1);
      unit.lessonCount = unit.lessons.length;
    });
  }

  // ---------- Progress ----------

  async recordProgress(
    userId: string,
    sectionId: string,
    unitId: string,
    lessonId: string,
  ): Promise<ProgressEntry> {
    return this.mutex.run(PROGRESS_FILE, async () => {
      const file = await readJson<ProgressFile>(PROGRESS_FILE, { entries: [] });
      const existing = file.entries.find(
        (e) =>
          e.userId === userId &&
          e.sectionId === sectionId &&
          e.unitId === unitId &&
          e.lessonId === lessonId,
      );
      if (existing) return existing;
      const entry: ProgressEntry = {
        userId,
        sectionId,
        unitId,
        lessonId,
        completedAt: new Date().toISOString(),
      };
      file.entries.push(entry);
      await atomicWriteJson(PROGRESS_FILE, file);
      return entry;
    });
  }

  async deleteProgress(userId: string, lessonId: string): Promise<void> {
    await this.mutex.run(PROGRESS_FILE, async () => {
      const file = await readJson<ProgressFile>(PROGRESS_FILE, { entries: [] });
      const before = file.entries.length;
      file.entries = file.entries.filter(
        (e) => !(e.userId === userId && e.lessonId === lessonId),
      );
      if (file.entries.length !== before) await atomicWriteJson(PROGRESS_FILE, file);
    });
  }

  async getUserProgress(userId: string): Promise<ProgressEntry[]> {
    const file = await readJson<ProgressFile>(PROGRESS_FILE, { entries: [] });
    return file.entries.filter((e) => e.userId === userId);
  }

  async getAllProgress(): Promise<ProgressEntry[]> {
    const file = await readJson<ProgressFile>(PROGRESS_FILE, { entries: [] });
    return file.entries;
  }
}

export const storage = new JsonStorage();
export { publicUser };
