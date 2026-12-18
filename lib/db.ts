import crypto from "node:crypto";
import { SEED_EMPLOYEES, SEED_REVIEWS } from "@/lib/seed-data";
import type {
  CreateReviewInput,
  Employee,
  Review,
  StorageMode,
} from "@/lib/types";

interface MemoryStore {
  employees: Employee[];
  reviews: Review[];
}

declare global {
  var __cpMemoryStore: MemoryStore | undefined;
}

function getMemoryStore(): MemoryStore {
  if (!globalThis.__cpMemoryStore) {
    globalThis.__cpMemoryStore = {
      employees: [...SEED_EMPLOYEES],
      reviews: [...SEED_REVIEWS],
    };
  }
  return globalThis.__cpMemoryStore;
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/+$/, ""), key };
}

export function getStorageMode(): StorageMode {
  return getSupabaseConfig() ? "supabase" : "memory";
}

async function supabaseFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    throw new Error("Supabase environment variables are not configured.");
  }

  const res = await fetch(`${cfg.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: cfg.key,
      Authorization: `Bearer ${cfg.key}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text();
    const err = new Error(`Supabase error (${res.status}): ${body}`);
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

export async function listEmployees(): Promise<Employee[]> {
  if (!getSupabaseConfig()) {
    return [...getMemoryStore().employees].sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  return supabaseFetch<Employee[]>(
    "employees?select=id,name,role,title,email&order=name.asc"
  );
}

export async function findEmployeeById(id: string): Promise<Employee | null> {
  if (!getSupabaseConfig()) {
    return (
      getMemoryStore().employees.find((emp) => emp.id === id) ?? null
    );
  }

  const rows = await supabaseFetch<Employee[]>(
    `employees?id=eq.${encodeURIComponent(id)}&select=id,name,role,title,email&limit=1`
  );
  return rows[0] ?? null;
}

export async function listReviews(filters?: {
  employeeId?: string;
  month?: string;
}): Promise<Review[]> {
  if (!getSupabaseConfig()) {
    return getMemoryStore()
      .reviews.filter((rev) => {
        if (filters?.employeeId && rev.employee_id !== filters.employeeId) {
          return false;
        }
        if (filters?.month && rev.month !== filters.month) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.month.localeCompare(a.month));
  }

  const params = new URLSearchParams({
    select:
      "id,employee_id,reviewer_id,month,output_quality,attendance,teamwork,comment,ai_assisted,created_at",
    order: "month.desc,created_at.desc",
  });
  if (filters?.employeeId) {
    params.append("employee_id", `eq.${filters.employeeId}`);
  }
  if (filters?.month) {
    params.append("month", `eq.${filters.month}`);
  }

  return supabaseFetch<Review[]>(`reviews?${params.toString()}`);
}

export class DuplicateReviewError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DuplicateReviewError";
  }
}

export async function createReview(input: CreateReviewInput): Promise<Review> {
  if (!getSupabaseConfig()) {
    const store = getMemoryStore();
    const exists = store.reviews.some(
      (r) => r.employee_id === input.employee_id && r.month === input.month
    );
    if (exists) {
      throw new DuplicateReviewError(
        "A review for this employee and month already exists."
      );
    }

    const created: Review = {
      id: crypto.randomUUID(),
      ...input,
      created_at: new Date().toISOString(),
    };
    store.reviews.unshift(created);
    return created;
  }

  try {
    const rows = await supabaseFetch<Review[]>("reviews", {
      method: "POST",
      headers: {
        Prefer: "return=representation",
      },
      body: JSON.stringify(input),
    });
    return rows[0];
  } catch (error) {
    const status = (error as Error & { status?: number }).status;
    if (status === 409) {
      throw new DuplicateReviewError(
        "A review for this employee and month already exists."
      );
    }
    throw error;
  }
}
