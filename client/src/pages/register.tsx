import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import type { Department } from "@shared/schema";

const DEPARTMENTS: { id: Department; label: string }[] = [
  { id: "software", label: "Software" },
  { id: "hardware", label: "Hardware" },
  { id: "business", label: "Business" },
];

export default function Register() {
  const [, setLocation] = useLocation();
  const { user, register } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [requestAdmin, setRequestAdmin] = useState(false);
  const [requestedDepartments, setRequestedDepartments] = useState<Department[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) setLocation("/dashboard");
  }, [user, setLocation]);

  const toggleDept = (dept: Department) => {
    setRequestedDepartments((prev) =>
      prev.includes(dept) ? prev.filter((d) => d !== dept) : [...prev, dept],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (requestAdmin && requestedDepartments.length === 0) {
      setError("Pick at least one department for your admin request, or uncheck the box.");
      return;
    }
    setSubmitting(true);
    try {
      await register({
        username: username.trim(),
        password,
        requestAdmin,
        requestedDepartments,
      });
      setLocation("/dashboard");
    } catch (err: any) {
      setError(err?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-24 pb-16 min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto px-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-[#122350]">Create your account</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                  minLength={3}
                />
                <p className="text-xs text-gray-500">
                  Letters, numbers, and _.- only. At least 3 characters.
                </p>
              </div>
              <div className="space-y-1">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  minLength={6}
                />
                <p className="text-xs text-gray-500">At least 6 characters.</p>
              </div>

              <div className="border-t pt-4 space-y-3">
                <div className="flex items-start gap-2">
                  <Checkbox
                    id="requestAdmin"
                    checked={requestAdmin}
                    onCheckedChange={(v) => setRequestAdmin(v === true)}
                  />
                  <div className="grid gap-1">
                    <Label htmlFor="requestAdmin" className="cursor-pointer">
                      I'd like to be a department admin
                    </Label>
                    <p className="text-xs text-gray-500">
                      You'll start as a student. The owner approves admin requests.
                    </p>
                  </div>
                </div>

                {requestAdmin && (
                  <div className="ml-6 space-y-2">
                    <Label className="text-xs uppercase tracking-wide text-gray-500">
                      Departments requested
                    </Label>
                    {DEPARTMENTS.map((d) => (
                      <div key={d.id} className="flex items-center gap-2">
                        <Checkbox
                          id={`dept-${d.id}`}
                          checked={requestedDepartments.includes(d.id)}
                          onCheckedChange={() => toggleDept(d.id)}
                        />
                        <Label htmlFor={`dept-${d.id}`} className="cursor-pointer font-normal">
                          {d.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2">
                  {error}
                </p>
              )}
              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#122350] hover:bg-[#1e3a8a] text-white"
              >
                {submitting ? "Creating account…" : "Create account"}
              </Button>
              <p className="text-sm text-gray-600 text-center">
                Already have an account?{" "}
                <Link href="/login" className="text-[#122350] font-medium hover:underline">
                  Sign in
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
