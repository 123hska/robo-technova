import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trash2, Plus, Check, X, CheckCircle2, Pencil } from "lucide-react";
import Footer from "@/components/footer";
import { useAuth } from "@/hooks/use-auth";
import { useSections, SECTIONS_KEY } from "@/hooks/use-content";
import { apiRequest } from "@/lib/queryClient";
import type {
  CreateLessonInput,
  CreateUnitInput,
  Department,
  Difficulty,
  ProgressEntry,
  PublicUser,
  UpdateLessonInput,
} from "@shared/schema";
import type { Lesson } from "@/hooks/use-content";

type StudentWithProgress = PublicUser & { progress: ProgressEntry[] };
type AdminRequestWithUsername = {
  userId: string;
  username: string;
  requestedDepartments: Department[];
  status: "pending" | "approved" | "rejected";
  requestedAt: string;
};

const ALL_DEPARTMENTS: Department[] = ["software", "hardware", "business"];
const DIFFICULTIES: Difficulty[] = ["Beginner", "Intermediate", "Advanced"];

export default function AdminPage() {
  const [, setLocation] = useLocation();
  const { user, isAdmin, isSuperAdmin, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      setLocation("/");
    }
  }, [isLoading, user, isAdmin, setLocation]);

  if (isLoading || !user || !isAdmin) {
    return <div className="pt-24 text-center text-gray-500">Loading…</div>;
  }

  const allowedDepartments: Department[] = isSuperAdmin
    ? ALL_DEPARTMENTS
    : (user.approvedDepartments as Department[]);

  return (
    <div className="pt-16">
      <section className="py-10 bg-[#122350]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white">Admin Panel</h1>
          <p className="text-blue-100 mt-2">
            Signed in as <span className="font-medium">{user.username}</span> ({user.role.replace("_", " ")})
            {!isSuperAdmin && allowedDepartments.length > 0 && (
              <>
                {" • Departments: "}
                {allowedDepartments.map((d) => (
                  <Badge key={d} variant="secondary" className="ml-1 capitalize">
                    {d}
                  </Badge>
                ))}
              </>
            )}
          </p>
        </div>
      </section>

      <section className="py-10 bg-gray-50 min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Tabs defaultValue={isSuperAdmin ? "requests" : "lessons"} className="w-full">
            <TabsList>
              {isSuperAdmin && <TabsTrigger value="requests">Approve Admins</TabsTrigger>}
              <TabsTrigger value="lessons">Manage Lessons</TabsTrigger>
              <TabsTrigger value="students">Student Progress</TabsTrigger>
            </TabsList>

            {isSuperAdmin && (
              <TabsContent value="requests" className="mt-6">
                <ApproveAdminsTab />
              </TabsContent>
            )}

            <TabsContent value="lessons" className="mt-6">
              <ManageLessonsTab allowedDepartments={allowedDepartments} />
            </TabsContent>

            <TabsContent value="students" className="mt-6">
              <StudentProgressTab allowedDepartments={allowedDepartments} />
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <Footer />
    </div>
  );
}

// ---------------- Approve Admins ----------------

function ApproveAdminsTab() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery<AdminRequestWithUsername[]>({
    queryKey: ["/api/admin/requests"],
  });

  const approve = useMutation({
    mutationFn: async ({
      userId,
      approvedDepartments,
    }: {
      userId: string;
      approvedDepartments: Department[];
    }) => {
      const res = await apiRequest("POST", `/api/admin/requests/${userId}/approve`, {
        approvedDepartments,
      });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/admin/requests"] });
      qc.invalidateQueries({ queryKey: ["/api/admin/students"] });
    },
  });

  const reject = useMutation({
    mutationFn: async (userId: string) => {
      await apiRequest("POST", `/api/admin/requests/${userId}/reject`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/admin/requests"] });
    },
  });

  if (isLoading) return <p className="text-gray-500">Loading requests…</p>;
  if (!data || data.length === 0)
    return (
      <Card>
        <CardContent className="p-6 text-gray-500">
          No pending admin requests.
        </CardContent>
      </Card>
    );

  return (
    <div className="space-y-4">
      {data.map((req) => (
        <RequestRow
          key={req.userId}
          req={req}
          onApprove={(depts) =>
            approve.mutateAsync({ userId: req.userId, approvedDepartments: depts })
          }
          onReject={() => reject.mutateAsync(req.userId)}
          isMutating={approve.isPending || reject.isPending}
        />
      ))}
    </div>
  );
}

function RequestRow({
  req,
  onApprove,
  onReject,
  isMutating,
}: {
  req: AdminRequestWithUsername;
  onApprove: (depts: Department[]) => Promise<unknown>;
  onReject: () => Promise<unknown>;
  isMutating: boolean;
}) {
  const [selected, setSelected] = useState<Department[]>(req.requestedDepartments);
  const toggle = (d: Department) =>
    setSelected((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d],
    );

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-[#122350]">{req.username}</h3>
            <p className="text-sm text-gray-500">
              Requested {new Date(req.requestedAt).toLocaleString()}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Wants admin access for:{" "}
              {req.requestedDepartments.map((d) => (
                <Badge key={d} variant="secondary" className="ml-1 capitalize">
                  {d}
                </Badge>
              ))}
            </p>
          </div>
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-gray-500">
              Approve for
            </Label>
            <div className="flex flex-wrap gap-3">
              {ALL_DEPARTMENTS.map((d) => (
                <label key={d} className="flex items-center gap-2 text-sm capitalize">
                  <Checkbox
                    checked={selected.includes(d)}
                    onCheckedChange={() => toggle(d)}
                  />
                  {d}
                </label>
              ))}
            </div>
            <div className="flex gap-2 pt-1">
              <Button
                size="sm"
                onClick={() => onApprove(selected)}
                disabled={isMutating || selected.length === 0}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Check className="w-4 h-4 mr-1" /> Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onReject()}
                disabled={isMutating}
              >
                <X className="w-4 h-4 mr-1" /> Reject
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------- Manage Lessons ----------------

function ManageLessonsTab({ allowedDepartments }: { allowedDepartments: Department[] }) {
  const { data: sections } = useSections();
  const [activeSection, setActiveSection] = useState<Department | "">(
    allowedDepartments[0] ?? "",
  );

  const section = useMemo(
    () => (activeSection ? sections?.find((s) => s.id === activeSection) : undefined),
    [sections, activeSection],
  );

  if (allowedDepartments.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-gray-500">
          You haven't been approved for any departments yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Label className="text-sm">Department</Label>
        <Select
          value={activeSection}
          onValueChange={(v) => setActiveSection(v as Department)}
        >
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Choose a department" />
          </SelectTrigger>
          <SelectContent>
            {allowedDepartments.map((d) => (
              <SelectItem key={d} value={d} className="capitalize">
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {section && <NewUnitDialog sectionId={section.id} />}
      </div>

      {!section ? (
        <p className="text-gray-500">Pick a department to manage its lessons.</p>
      ) : section.units.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-gray-500">
            No units yet. Click "New Unit" to create one.
          </CardContent>
        </Card>
      ) : (
        section.units.map((unit) => (
          <Card key={unit.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="text-[#122350]">{unit.title}</span>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{unit.difficulty}</Badge>
                  <NewLessonDialog sectionId={section.id} unitId={unit.id} />
                  <DeleteUnitButton sectionId={section.id} unitId={unit.id} unitTitle={unit.title} />
                </div>
              </CardTitle>
              <p className="text-sm text-gray-500">{unit.description}</p>
            </CardHeader>
            <CardContent>
              {unit.lessons.length === 0 ? (
                <p className="text-sm text-gray-500">No lessons yet in this unit.</p>
              ) : (
                <ul className="divide-y">
                  {unit.lessons.map((lesson) => (
                    <li key={lesson.id} className="py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">#{lesson.order}</span>
                          <span className="font-medium text-[#122350]">{lesson.title}</span>
                          <Badge variant="outline" className="text-xs">
                            {lesson.difficulty}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5">{lesson.description}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <EditLessonDialog
                          sectionId={section.id}
                          unitId={unit.id}
                          lesson={lesson}
                        />
                        <DeleteLessonButton
                          sectionId={section.id}
                          unitId={unit.id}
                          lessonId={lesson.id}
                          lessonTitle={lesson.title}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}

function NewUnitDialog({ sectionId }: { sectionId: string }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<CreateUnitInput>({
    id: "",
    title: "",
    description: "",
    difficulty: "Beginner",
  });
  const [error, setError] = useState<string | null>(null);

  const create = useMutation({
    mutationFn: async (input: CreateUnitInput) => {
      const res = await apiRequest("POST", `/api/sections/${sectionId}/units`, input);
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SECTIONS_KEY });
      setOpen(false);
      setForm({ id: "", title: "", description: "", difficulty: "Beginner" });
    },
    onError: (e: any) => setError(e?.message || "Failed to create"),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-[#122350] hover:bg-[#1e3a8a] text-white">
          <Plus className="w-4 h-4 mr-1" /> New Unit
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Unit</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="unit-id">Unit ID (slug)</Label>
            <Input
              id="unit-id"
              value={form.id}
              onChange={(e) => setForm({ ...form, id: e.target.value })}
              placeholder="my-new-unit"
            />
            <p className="text-xs text-gray-500">Lowercase letters, numbers, and hyphens.</p>
          </div>
          <div className="space-y-1">
            <Label htmlFor="unit-title">Title</Label>
            <Input
              id="unit-title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="unit-desc">Description</Label>
            <Textarea
              id="unit-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Difficulty</Label>
            <Select
              value={form.difficulty}
              onValueChange={(v) => setForm({ ...form, difficulty: v as Difficulty })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DIFFICULTIES.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button
            onClick={() => {
              setError(null);
              create.mutate(form);
            }}
            disabled={create.isPending}
            className="bg-[#122350] hover:bg-[#1e3a8a] text-white"
          >
            {create.isPending ? "Creating…" : "Create unit"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NewLessonDialog({ sectionId, unitId }: { sectionId: string; unitId: string }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<CreateLessonInput>({
    id: "",
    title: "",
    description: "",
    content: "",
    readTime: "5 min read",
    difficulty: "Beginner",
  });
  const [error, setError] = useState<string | null>(null);

  const create = useMutation({
    mutationFn: async (input: CreateLessonInput) => {
      const res = await apiRequest(
        "POST",
        `/api/sections/${sectionId}/units/${unitId}/lessons`,
        input,
      );
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SECTIONS_KEY });
      setOpen(false);
      setForm({
        id: "",
        title: "",
        description: "",
        content: "",
        readTime: "5 min read",
        difficulty: "Beginner",
      });
    },
    onError: (e: any) => setError(e?.message || "Failed to create"),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Plus className="w-4 h-4 mr-1" /> Lesson
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>New Lesson</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="lesson-id">Lesson ID (slug)</Label>
              <Input
                id="lesson-id"
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                placeholder="intro-to-x"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lesson-readtime">Read time</Label>
              <Input
                id="lesson-readtime"
                value={form.readTime}
                onChange={(e) => setForm({ ...form, readTime: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="lesson-title">Title</Label>
            <Input
              id="lesson-title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="lesson-desc">Description</Label>
            <Textarea
              id="lesson-desc"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="lesson-content">Content (Markdown)</Label>
            <Textarea
              id="lesson-content"
              rows={10}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="font-mono text-sm"
              placeholder="# Lesson Title&#10;&#10;Your markdown content here…"
            />
          </div>
          <div className="space-y-1">
            <Label>Difficulty</Label>
            <Select
              value={form.difficulty}
              onValueChange={(v) => setForm({ ...form, difficulty: v as Difficulty })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DIFFICULTIES.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button
            onClick={() => {
              setError(null);
              create.mutate(form);
            }}
            disabled={create.isPending}
            className="bg-[#122350] hover:bg-[#1e3a8a] text-white"
          >
            {create.isPending ? "Creating…" : "Create lesson"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditLessonDialog({
  sectionId,
  unitId,
  lesson,
}: {
  sectionId: string;
  unitId: string;
  lesson: Lesson;
}) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<UpdateLessonInput>({
    title: lesson.title,
    description: lesson.description,
    content: lesson.content,
    readTime: lesson.readTime,
    difficulty: lesson.difficulty,
  });
  const [error, setError] = useState<string | null>(null);

  // Reset the form when the dialog opens (in case the lesson was edited elsewhere)
  const handleOpenChange = (next: boolean) => {
    if (next) {
      setForm({
        title: lesson.title,
        description: lesson.description,
        content: lesson.content,
        readTime: lesson.readTime,
        difficulty: lesson.difficulty,
      });
      setError(null);
    }
    setOpen(next);
  };

  const update = useMutation({
    mutationFn: async (input: UpdateLessonInput) => {
      const res = await apiRequest(
        "PUT",
        `/api/sections/${sectionId}/units/${unitId}/lessons/${lesson.id}`,
        input,
      );
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SECTIONS_KEY });
      setOpen(false);
    },
    onError: (e: any) => setError(e?.message || "Failed to save"),
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant="ghost"
          className="text-[#122350] hover:text-[#1e3a8a]"
          title="Edit lesson"
        >
          <Pencil className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit lesson · {lesson.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Lesson ID (slug)</Label>
              <Input value={lesson.id} disabled />
              <p className="text-xs text-gray-500">Lesson IDs can't be renamed.</p>
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-readtime">Read time</Label>
              <Input
                id="edit-readtime"
                value={form.readTime ?? ""}
                onChange={(e) => setForm({ ...form, readTime: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-title">Title</Label>
            <Input
              id="edit-title"
              value={form.title ?? ""}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-desc">Description</Label>
            <Textarea
              id="edit-desc"
              rows={2}
              value={form.description ?? ""}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-content">Content (Markdown)</Label>
            <Textarea
              id="edit-content"
              rows={14}
              value={form.content ?? ""}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="font-mono text-sm"
            />
            <p className="text-xs text-gray-500">
              Supports headings (#, ##, ###), <strong>bold</strong>, lists, blockquotes,
              inline <code>`code`</code>, and fenced code blocks (```).
            </p>
          </div>
          <div className="space-y-1">
            <Label>Difficulty</Label>
            <Select
              value={form.difficulty ?? "Beginner"}
              onValueChange={(v) => setForm({ ...form, difficulty: v as Difficulty })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DIFFICULTIES.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button
            onClick={() => {
              setError(null);
              update.mutate(form);
            }}
            disabled={update.isPending}
            className="bg-[#122350] hover:bg-[#1e3a8a] text-white"
          >
            {update.isPending ? "Saving…" : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeleteUnitButton({
  sectionId,
  unitId,
  unitTitle,
}: {
  sectionId: string;
  unitId: string;
  unitTitle: string;
}) {
  const qc = useQueryClient();
  const del = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/sections/${sectionId}/units/${unitId}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: SECTIONS_KEY }),
  });

  return (
    <Button
      size="sm"
      variant="outline"
      className="text-red-600 hover:text-red-700"
      onClick={() => {
        if (confirm(`Delete unit "${unitTitle}" and all its lessons?`)) {
          del.mutate();
        }
      }}
      disabled={del.isPending}
    >
      <Trash2 className="w-4 h-4" />
    </Button>
  );
}

function DeleteLessonButton({
  sectionId,
  unitId,
  lessonId,
  lessonTitle,
}: {
  sectionId: string;
  unitId: string;
  lessonId: string;
  lessonTitle: string;
}) {
  const qc = useQueryClient();
  const del = useMutation({
    mutationFn: async () => {
      await apiRequest(
        "DELETE",
        `/api/sections/${sectionId}/units/${unitId}/lessons/${lessonId}`,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: SECTIONS_KEY }),
  });

  return (
    <Button
      size="sm"
      variant="ghost"
      className="text-red-600 hover:text-red-700"
      onClick={() => {
        if (confirm(`Delete lesson "${lessonTitle}"?`)) {
          del.mutate();
        }
      }}
      disabled={del.isPending}
    >
      <Trash2 className="w-4 h-4" />
    </Button>
  );
}

// ---------------- Student Progress ----------------

function StudentProgressTab({ allowedDepartments }: { allowedDepartments: Department[] }) {
  const { data: sections } = useSections();
  const { data: students, isLoading } = useQuery<StudentWithProgress[]>({
    queryKey: ["/api/admin/students"],
  });

  const visibleSections = useMemo(
    () => (sections ?? []).filter((s) => allowedDepartments.includes(s.id as Department)),
    [sections, allowedDepartments],
  );
  const lessonColumns = useMemo(
    () =>
      visibleSections.flatMap((s) =>
        s.units.flatMap((u) =>
          u.lessons.map((l) => ({
            sectionId: s.id,
            sectionName: s.name,
            unitTitle: u.title,
            lessonId: l.id,
            lessonTitle: l.title,
          })),
        ),
      ),
    [visibleSections],
  );

  if (isLoading) return <p className="text-gray-500">Loading students…</p>;
  if (!students || students.length === 0)
    return (
      <Card>
        <CardContent className="p-6 text-gray-500">No students have signed up yet.</CardContent>
      </Card>
    );

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Showing {students.length} student{students.length === 1 ? "" : "s"} across{" "}
        {lessonColumns.length} lesson{lessonColumns.length === 1 ? "" : "s"} in your departments.
      </p>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="sticky left-0 bg-white z-10">Student</TableHead>
                <TableHead>Completed</TableHead>
                {lessonColumns.map((c) => (
                  <TableHead key={`${c.sectionId}-${c.lessonId}`} className="whitespace-nowrap">
                    <div className="text-xs text-gray-500">{c.sectionName} · {c.unitTitle}</div>
                    <div>{c.lessonTitle}</div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => {
                const done = new Set(student.progress.map((p) => p.lessonId));
                const completedCount = lessonColumns.filter((c) => done.has(c.lessonId)).length;
                return (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium sticky left-0 bg-white z-10">
                      {student.username}
                    </TableCell>
                    <TableCell>
                      {completedCount}/{lessonColumns.length}
                    </TableCell>
                    {lessonColumns.map((c) => (
                      <TableCell key={`${student.id}-${c.lessonId}`} className="text-center">
                        {done.has(c.lessonId) ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600 inline" />
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
