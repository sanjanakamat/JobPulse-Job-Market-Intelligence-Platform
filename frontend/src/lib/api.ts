import type {
  Comparison,
  Filters,
  Gap,
  JobDetails,
  JobPage,
  LoginResponse,
  Overview,
  Profile,
  SavedJob,
  Status,
  User,
} from "./types";
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
let token: string | null = null;
export function configureToken(value: string | null) {
  token = value;
}
export function query(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") search.set(k, String(v));
  });
  const s = search.toString();
  return s ? "?" + s : "";
}
async function request<T>(
  path: string,
  options: RequestInit = {},
  authenticated = false,
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body) headers.set("Content-Type", "application/json");
  if (authenticated && token) headers.set("Authorization", "Bearer " + token);
  let response: Response;
  try {
    response = await fetch(path, { ...options, headers });
  } catch {
    throw new ApiError(
      0,
      "Cannot reach the backend. Make sure Spring Boot is running on port 8080.",
    );
  }
  if (!response.ok) {
    let body: { message?: string; detail?: string } = {};
    try {
      body = await response.json();
    } catch {
      /* non-json error */
    }
    if (authenticated && response.status === 401)
      window.dispatchEvent(new Event("session-expired"));
    const defaults: Record<number, string> = {
      400: "Check the supplied values.",
      401: authenticated
        ? "Your session has expired. Please sign in again."
        : "Invalid email or password.",
      403: "You do not have permission.",
      404: "This record was not found.",
      409: "This record already exists.",
      500: "The server could not complete the request.",
      502: "Backend unavailable. Start Spring Boot.",
    };
    throw new ApiError(
      response.status,
      body.detail ||
        body.message ||
        defaults[response.status] ||
        `Request failed (${response.status})`,
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
const json = (method: string, data: unknown): RequestInit => ({
  method,
  body: JSON.stringify(data),
});
export const api = {
  overview: (role = "") =>
    request<Overview>("/api/analytics/overview" + query({ role })),
  jobs: (filters: Filters) =>
    request<JobPage>("/api/jobs" + query({ ...filters })),
  job: (id: number) => request<JobDetails>("/api/jobs/" + id),
  skills: (search = "") =>
    request<string[]>("/api/skills" + query({ search, limit: 20 })),
  compare: (role1: string, role2: string) =>
    request<Comparison>("/api/analytics/compare" + query({ role1, role2 })),
  login: (data: { email: string; password: string }) =>
    request<LoginResponse>("/api/auth/login", json("POST", data)),
  register: (data: { name: string; email: string; password: string }) =>
    request<User>("/api/auth/register", json("POST", data)),
  me: () => request<User>("/api/me", {}, true),
  profile: () => request<Profile>("/api/me/profile", {}, true),
  updateProfile: (data: { targetRole: string; skills: string[] }) =>
    request<Profile>("/api/me/profile", json("PUT", data), true),
  gap: () => request<Gap>("/api/me/skill-gap", {}, true),
  saved: () => request<SavedJob[]>("/api/me/saved-jobs", {}, true),
  save: (jobId: number) =>
    request<SavedJob>("/api/me/saved-jobs", json("POST", { jobId }), true),
  updateSaved: (id: number, data: { status?: Status; notes?: string }) =>
    request<SavedJob>("/api/me/saved-jobs/" + id, json("PATCH", data), true),
  deleteSaved: (id: number) =>
    request<void>("/api/me/saved-jobs/" + id, { method: "DELETE" }, true),
  admin: () => request<{ message: string }>("/api/admin/check", {}, true),
  health: () => request<{ status: string }>("/actuator/health"),
};
