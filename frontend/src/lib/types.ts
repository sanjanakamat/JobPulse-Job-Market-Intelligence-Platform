export type CountItem = { label: string; count: number };
export type Overview = {
  totalJobs: number;
  uniqueSkills: number;
  averageSalaryLpa: number | null;
  salarySampleCount: number;
  topSkills: CountItem[];
  jobsByCity: CountItem[];
  jobsByRole: CountItem[];
  workModeDistribution: CountItem[];
};
export type Job = {
  id: number;
  jobTitle: string;
  roleCategory: string | null;
  company: string | null;
  city: string | null;
  workMode: string | null;
  expMin: number | null;
  expMax: number | null;
  salMinLpa: number | null;
  salMaxLpa: number | null;
  source: string;
  jobUrl: string;
  lastSeenAt: string;
};
export type JobPage = {
  content: Job[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
};
export type JobDetails = {
  job: Job;
  rawLocation: string | null;
  firstSeenAt: string;
  skills: string[];
};
export type User = {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
};
export type LoginResponse = {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
};
export type Profile = {
  targetRole: string | null;
  skills: string[];
  updatedAt: string | null;
};
export type Gap = {
  targetRole: string | null;
  totalJobs: number;
  evaluatedSkills: number;
  matchedCount: number;
  missingCount: number;
  coveragePercentage: number | null;
  matchedSkills: CountItem[];
  missingSkills: CountItem[];
};
export type Status = "Saved" | "Applied" | "Interviewing";
export type SavedJob = {
  id: number;
  jobId: number;
  jobTitle: string;
  company: string | null;
  city: string | null;
  workMode: string | null;
  jobUrl: string;
  status: Status;
  notes: string | null;
  updatedAt: string;
};
export type Comparison = {
  role1: string;
  overview1: Overview;
  role2: string;
  overview2: Overview;
};
export type Filters = {
  keyword: string;
  city: string;
  workMode: string;
  experience: string;
  page: number;
  size: number;
};
