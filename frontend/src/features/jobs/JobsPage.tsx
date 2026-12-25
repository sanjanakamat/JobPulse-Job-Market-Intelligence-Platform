import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import {
  Search,
  MapPin,
  Bookmark,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  BriefcaseBusiness,
} from "lucide-react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from "@tanstack/react-table";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Filters, Job } from "@/lib/types";
import { experience, salary, safeUrl, number } from "@/lib/utils";
import {
  PageHeading,
  Busy,
  Failure,
  Empty,
  Pill,
  Select,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useAuth } from "../auth/session";
const initial: Filters = {
  keyword: "",
  city: "",
  workMode: "",
  experience: "",
  page: 0,
  size: 10,
};
export function useSaveJob() {
  const { session } = useAuth(),
    qc = useQueryClient(),
    navigate = useNavigate(),
    location = useLocation();
  const saved = useQuery({
    queryKey: ["saved", session?.user.id],
    queryFn: api.saved,
    enabled: !!session,
  });
  const mutation = useMutation({
    mutationFn: api.save,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["saved"] });
      toast.success("Job saved to your tracker");
    },
    onError: (e) => toast.error(e.message),
  });
  return {
    isSaved: (id: number) => saved.data?.some((x) => x.jobId === id) ?? false,
    pending: mutation.isPending,
    save: (id: number) => {
      if (!session) {
        navigate("/login", { state: { from: location.pathname } });
        return;
      }
      mutation.mutate(id);
    },
  };
}
export default function JobsPage() {
  const [filters, setFilters] = useState(initial),
    [keyword, setKeyword] = useState("");
  useEffect(() => {
    const t = setTimeout(
      () => setFilters((f) => ({ ...f, keyword: keyword.trim(), page: 0 })),
      300,
    );
    return () => clearTimeout(t);
  }, [keyword]);
  const jobs = useQuery({
    queryKey: ["jobs", filters],
    queryFn: () => api.jobs(filters),
    placeholderData: (prev) => prev,
  });
  const overview = useQuery({
    queryKey: ["overview", ""],
    queryFn: () => api.overview(),
  });
  const saves = useSaveJob();
  const columns = [
    createColumnHelper<Job>().accessor("jobTitle", {
      header: "Job title / company",
      cell: ({ row }) => (
        <div className="flex items-start gap-3">
          <div className="company-icon">
            {(row.original.company || "?").slice(0, 2).toUpperCase()}
          </div>
          <div>
            <Link
              className="font-semibold hover:text-primary"
              to={"/jobs/" + row.original.id}
            >
              {row.original.jobTitle}
            </Link>
            <p className="muted text-xs mt-1">
              {row.original.company || "Company not specified"}
            </p>
          </div>
        </div>
      ),
    }),
    createColumnHelper<Job>().accessor("city", {
      header: "Location",
      cell: ({ row }) => (
        <div>
          <span>{row.original.city || "Not specified"}</span>
          <p className="muted text-xs mt-1">
            {row.original.workMode || "Mode not specified"}
          </p>
        </div>
      ),
    }),
    createColumnHelper<Job>().display({
      id: "experience",
      header: "Experience",
      cell: ({ row }) => experience(row.original.expMin, row.original.expMax),
    }),
    createColumnHelper<Job>().display({
      id: "salary",
      header: "Salary",
      cell: ({ row }) => salary(row.original.salMinLpa, row.original.salMaxLpa),
    }),
    createColumnHelper<Job>().display({
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button
            size="icon"
            variant="ghost"
            aria-label="Save job"
            disabled={saves.pending || saves.isSaved(row.original.id)}
            onClick={() => saves.save(row.original.id)}
          >
            <Bookmark
              className={
                saves.isSaved(row.original.id)
                  ? "fill-teal-600 text-teal-600"
                  : ""
              }
            />
          </Button>
          <Button asChild variant="ghost" size="icon">
            <Link aria-label="View job" to={"/jobs/" + row.original.id}>
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
      ),
    }),
  ];
  const table = useReactTable({
    data: jobs.data?.content ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });
  function filter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((f) => ({ ...f, [key]: value, page: 0 }));
  }
  return (
    <>
      <PageHeading
        title="Explore jobs"
        description="Find opportunities that match your interests and experience."
      />
      <Card className="p-4">
        <div className="filters">
          <label className="search-field">
            <Search size={18} />
            <Input
              aria-label="Search jobs"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Job title or company"
            />
          </label>
          <Select
            label="City"
            placeholder="All cities"
            options={
              overview.data?.jobsByCity
                .map((x) => x.label)
                .filter((x) => x !== "Unknown") ?? []
            }
            value={filters.city}
            onChange={(v) => filter("city", v)}
          />
          <Select
            label="Work mode"
            placeholder="All work modes"
            options={["Onsite", "Hybrid", "Remote"]}
            value={filters.workMode}
            onChange={(v) => filter("workMode", v)}
          />
          <Input
            type="number"
            min="0"
            max="60"
            aria-label="Years of experience"
            placeholder="Experience (yrs)"
            value={filters.experience}
            onChange={(e) => filter("experience", e.target.value)}
          />
          <Button
            variant="ghost"
            onClick={() => {
              setKeyword("");
              setFilters(initial);
            }}
          >
            Reset
          </Button>
        </div>
      </Card>
      {jobs.isPending ? (
        <Busy />
      ) : jobs.error ? (
        <Failure error={jobs.error} retry={() => jobs.refetch()} />
      ) : jobs.data ? (
        <>
          <div className="list-toolbar">
            <strong>{number(jobs.data.totalElements)} listings</strong>
            <span className="muted text-sm">
              {jobs.isFetching ? "Updating results…" : "Historical listings"}
            </span>
          </div>
          {!jobs.data.content.length ? (
            <Empty
              title="No matching jobs"
              detail="Try broadening your filters."
            />
          ) : (
            <Card className="overflow-hidden">
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    {table.getHeaderGroups().map((g) => (
                      <tr key={g.id}>
                        {g.headers.map((h) => (
                          <th key={h.id}>
                            {flexRender(
                              h.column.columnDef.header,
                              h.getContext(),
                            )}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody>
                    {table.getRowModel().rows.map((row) => (
                      <tr key={row.id}>
                        {row.getVisibleCells().map((c) => (
                          <td key={c.id}>
                            {flexRender(
                              c.column.columnDef.cell,
                              c.getContext(),
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="pagination">
                <span className="muted text-sm">
                  Page {jobs.data.page + 1} of{" "}
                  {Math.max(1, jobs.data.totalPages)}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={filters.page === 0 || jobs.isFetching}
                    onClick={() =>
                      setFilters((f) => ({ ...f, page: f.page - 1 }))
                    }
                  >
                    <ChevronLeft />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={jobs.data.last || jobs.isFetching}
                    onClick={() =>
                      setFilters((f) => ({ ...f, page: f.page + 1 }))
                    }
                  >
                    Next
                    <ChevronRight />
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </>
      ) : null}
    </>
  );
}
export function JobDetailsPage() {
  const { id } = useParams(),
    jobId = Number(id);
  const q = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => api.job(jobId),
    enabled: Number.isSafeInteger(jobId) && jobId > 0,
  });
  const saves = useSaveJob();
  if (!Number.isSafeInteger(jobId) || jobId <= 0)
    return <Empty title="Invalid job ID" />;
  return (
    <>
      <Button asChild variant="ghost" className="mb-2">
        <Link to="/jobs">
          <ArrowLeft />
          Back to jobs
        </Link>
      </Button>
      {q.isPending ? (
        <Busy />
      ) : q.error ? (
        <Failure error={q.error} retry={() => q.refetch()} />
      ) : q.data ? (
        <>
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="company-icon mb-4">
                  <BriefcaseBusiness />
                </div>
                <h1>{q.data.job.jobTitle}</h1>
                <p className="muted mt-2">
                  {q.data.job.company || "Company not specified"}
                </p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <Pill>
                    <MapPin size={13} />
                    {q.data.rawLocation || q.data.job.city || "Unknown"}
                  </Pill>
                  <Pill>
                    {q.data.job.workMode || "Work mode not specified"}
                  </Pill>
                  <Pill>
                    {experience(q.data.job.expMin, q.data.job.expMax)}
                  </Pill>
                  <Pill>
                    {salary(q.data.job.salMinLpa, q.data.job.salMaxLpa)}
                  </Pill>
                </div>
              </div>
              <Button
                disabled={saves.pending || saves.isSaved(jobId)}
                onClick={() => saves.save(jobId)}
              >
                <Bookmark />
                {saves.isSaved(jobId) ? "Saved" : "Save job"}
              </Button>
            </div>
          </Card>
          <Card className="p-6">
            <h2>Skills mentioned</h2>
            <div className="flex flex-wrap gap-2 mt-4">
              {q.data.skills.map((s) => (
                <Pill key={s}>{s}</Pill>
              ))}
              {!q.data.skills.length && (
                <p className="muted">No skills available.</p>
              )}
            </div>
          </Card>
          <Card className="p-6">
            <h2>Original listing</h2>
            <p className="muted text-sm mt-2 mb-4">
              Source: {q.data.job.source}. This record is historical;
              availability and application links may have changed.
            </p>
            {safeUrl(q.data.job.jobUrl) && (
              <Button asChild variant="outline">
                <a
                  href={safeUrl(q.data.job.jobUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View original listing
                  <ArrowUpRight />
                </a>
              </Button>
            )}
          </Card>
        </>
      ) : null}
    </>
  );
}
