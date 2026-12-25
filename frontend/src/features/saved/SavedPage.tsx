import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Bookmark,
  ExternalLink,
  Trash2,
  Pencil,
  CheckCircle2,
  BriefcaseBusiness,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { safeUrl, shortDate } from "@/lib/utils";
import type { SavedJob, Status } from "@/lib/types";
import { PageHeading, Busy, Failure, Empty, Pill } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { useAuth } from "../auth/session";
const statuses: Status[] = ["Saved", "Applied", "Interviewing"];
export default function SavedPage() {
  const { session } = useAuth(),
    qc = useQueryClient();
  const [filter, setFilter] = useState<Status | "">(""),
    [editing, setEditing] = useState<SavedJob | null>(null),
    [notes, setNotes] = useState(""),
    [status, setStatus] = useState<Status>("Saved"),
    [removing, setRemoving] = useState<SavedJob | null>(null);
  const q = useQuery({
    queryKey: ["saved", session?.user.id],
    queryFn: api.saved,
  });
  const update = useMutation({
    mutationFn: ({
      id,
      status,
      notes,
    }: {
      id: number;
      status: Status;
      notes: string;
    }) => api.updateSaved(id, { status, notes }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["saved"] });
      setEditing(null);
      toast.success("Job tracker updated");
    },
    onError: (e) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: api.deleteSaved,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["saved"] });
      setRemoving(null);
      toast.success("Job removed");
    },
    onError: (e) => toast.error(e.message),
  });
  const rows = q.data?.filter((x) => !filter || x.status === filter) ?? [];
  return (
    <>
      <PageHeading
        title="Saved jobs"
        description="Keep your opportunities and application progress in one place."
        action={
          <Button asChild variant="outline">
            <Link to="/jobs">Explore jobs</Link>
          </Button>
        }
      />
      {q.isPending ? (
        <Busy />
      ) : q.error ? (
        <Failure error={q.error} retry={() => q.refetch()} />
      ) : (
        <>
          <div className="three-grid">
            {statuses.map((s, i) => (
              <Card key={s} className="metric">
                <div className="flex items-center justify-between">
                  <span className="metric-label">{s}</span>
                  <span className="metric-icon">
                    {i === 0 ? (
                      <Bookmark size={18} />
                    ) : i === 1 ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      <BriefcaseBusiness size={18} />
                    )}
                  </span>
                </div>
                <strong>
                  {q.data?.filter((x) => x.status === s).length ?? 0}
                </strong>
              </Card>
            ))}
          </div>
          <div className="tab-row">
            {(["", ...statuses] as const).map((s) => (
              <button
                key={s}
                className={filter === s ? "selected" : ""}
                onClick={() => setFilter(s)}
              >
                {s || "All jobs"}
              </button>
            ))}
          </div>
          {!rows.length ? (
            <Empty
              title={
                filter
                  ? "No " + filter.toLowerCase() + " jobs"
                  : "No saved jobs yet"
              }
              detail="Save listings from Explore jobs to build your personal tracker."
              action={
                <Button asChild>
                  <Link to="/jobs">Explore jobs</Link>
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {rows.map((job) => (
                <Card key={job.id} className="p-5">
                  <div className="flex flex-wrap justify-between gap-4">
                    <div className="min-w-0">
                      <Link
                        className="font-semibold hover:text-primary"
                        to={"/jobs/" + job.jobId}
                      >
                        {job.jobTitle}
                      </Link>
                      <p className="muted text-sm mt-1">
                        {job.company || "Unknown company"} ·{" "}
                        {job.city || "Unknown location"}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <Pill>{job.status}</Pill>
                        <Pill>{job.workMode || "Mode unspecified"}</Pill>
                      </div>
                    </div>
                    <div className="flex items-start gap-1">
                      {safeUrl(job.jobUrl) && (
                        <Button size="icon" variant="ghost" asChild>
                          <a
                            href={safeUrl(job.jobUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Original listing"
                          >
                            <ExternalLink />
                          </a>
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Edit record"
                        onClick={() => {
                          setEditing(job);
                          setNotes(job.notes ?? "");
                          setStatus(job.status);
                        }}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Remove record"
                        onClick={() => setRemoving(job)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                  {job.notes && (
                    <p className="bg-muted rounded-md p-3 text-sm mt-4 whitespace-pre-wrap break-words">
                      {job.notes}
                    </p>
                  )}
                  <p className="muted text-xs mt-4">
                    Updated {shortDate(job.updatedAt)}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
      <Modal
        open={!!editing}
        onOpenChange={(v) => {
          if (!v && !update.isPending) setEditing(null);
        }}
        title="Update application"
      >
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (editing) update.mutate({ id: editing.id, status, notes });
          }}
        >
          <label className="field">
            Status
            <select
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value as Status)}
            >
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Notes
            <textarea
              className="select min-h-28"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add interview dates or application notes"
            />
          </label>
          <Button disabled={update.isPending}>Save changes</Button>
        </form>
      </Modal>
      <Modal
        open={!!removing}
        onOpenChange={(v) => {
          if (!v && !remove.isPending) setRemoving(null);
        }}
        title="Remove saved job?"
      >
        <p className="muted text-sm mb-5">
          This removes your tracker entry and notes, not the market listing.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setRemoving(null)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() => removing && remove.mutate(removing.id)}
          >
            Remove
          </Button>
        </div>
      </Modal>
    </>
  );
}
