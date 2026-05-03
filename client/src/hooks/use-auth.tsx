import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type {
  Department,
  PublicUser,
  RegisterInput,
  LoginInput,
} from "@shared/schema";

const ME_KEY = ["/api/auth/me"] as const;

interface AuthContextValue {
  user: PublicUser | null;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<PublicUser>;
  register: (input: RegisterInput) => Promise<PublicUser>;
  logout: () => Promise<void>;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  hasDepartment: (dept: Department) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery<PublicUser | null>({
    queryKey: ME_KEY,
  });
  const user = (data ?? null) as PublicUser | null;

  const loginMutation = useMutation({
    mutationFn: async (input: LoginInput): Promise<PublicUser> => {
      const res = await apiRequest("POST", "/api/auth/login", input);
      return (await res.json()) as PublicUser;
    },
    onSuccess: (u) => {
      qc.setQueryData(ME_KEY, u);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (input: RegisterInput): Promise<PublicUser> => {
      const res = await apiRequest("POST", "/api/auth/register", input);
      return (await res.json()) as PublicUser;
    },
    onSuccess: (u) => {
      qc.setQueryData(ME_KEY, u);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/logout");
    },
    onSuccess: () => {
      qc.setQueryData(ME_KEY, null);
      qc.invalidateQueries({ queryKey: ["/api/progress/me"] });
      qc.invalidateQueries({ queryKey: ["/api/admin/students"] });
      qc.invalidateQueries({ queryKey: ["/api/admin/requests"] });
    },
  });

  const hasDepartment = useCallback(
    (dept: Department) => {
      if (!user) return false;
      if (user.role === "super_admin") return true;
      return user.role === "admin" && user.approvedDepartments.includes(dept);
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      login: (input) => loginMutation.mutateAsync(input),
      register: (input) => registerMutation.mutateAsync(input),
      logout: () => logoutMutation.mutateAsync(),
      isAdmin: !!user && (user.role === "admin" || user.role === "super_admin"),
      isSuperAdmin: !!user && user.role === "super_admin",
      hasDepartment,
    }),
    [user, isLoading, loginMutation, registerMutation, logoutMutation, hasDepartment],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export function invalidateAuth() {
  queryClient.invalidateQueries({ queryKey: ME_KEY });
}
