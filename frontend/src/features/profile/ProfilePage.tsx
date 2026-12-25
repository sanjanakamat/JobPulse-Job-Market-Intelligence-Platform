import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { X, Plus, Check, UserRound } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "../auth/session";
import { PageHeading, Busy, Failure, Select } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import type { Profile } from "@/lib/types";
function Editor({ profile, roles }: { profile: Profile; roles: string[] }) {
  const { session } = useAuth(),
    qc = useQueryClient();
  const [role, setRole] = useState(profile.targetRole ?? ""),
    [skills, setSkills] = useState(profile.skills),
    [input, setInput] = useState(""),
    [search, setSearch] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setSearch(input.trim()), 250);
    return () => clearTimeout(t);
  }, [input]);
  const suggestions = useQuery({
    queryKey: ["skills", search],
    queryFn: () => api.skills(search),
    enabled: !!search,
  });
  const save = useMutation({
    mutationFn: () => api.updateProfile({ targetRole: role, skills }),
    onSuccess: async (data) => {
      setSkills(data.skills);
      setRole(data.targetRole ?? "");
      await qc.invalidateQueries({ queryKey: ["profile"] });
      await qc.invalidateQueries({ queryKey: ["gap"] });
      toast.success("Career profile updated");
    },
    onError: (e) => toast.error(e.message),
  });
  function add(value: string) {
    const normalized = value.trim().toLowerCase().replace(/\s+/g, " ");
    if (
      !normalized ||
      normalized.length > 100 ||
      skills.length >= 100 ||
      skills.includes(normalized)
    )
      return;
    setSkills((old) => [...old, normalized].sort());
    setInput("");
  }
  return (
    <Card className="p-6">
      <h2>Career preferences</h2>
      <p className="muted text-sm mt-1">
        Your target role and existing skills power personalized skill-gap
        analysis.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (role) save.mutate();
        }}
        className="space-y-6 mt-6"
      >
        <label className="field">
          Target role
          <Select
            label="Target role"
            options={[...new Set([...roles, ...(role ? [role] : [])])]}
            value={role}
            onChange={setRole}
          />
        </label>
        <div>
          <h3 className="text-sm font-semibold mb-2">
            My skills · {skills.length}
          </h3>
          <div className="flex flex-wrap gap-2 min-h-[30px]">
            {skills.map((s) => (
              <span className="skill-chip" key={s}>
                {s}
                <button
                  type="button"
                  aria-label={"Remove " + s}
                  onClick={() => setSkills((old) => old.filter((v) => v !== s))}
                >
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 mt-3">
            <Input
              aria-label="Add skill"
              placeholder="Search or type a technical skill"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={100}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  add(input);
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => add(input)}
              disabled={!input.trim() || skills.length >= 100}
            >
              <Plus />
              Add
            </Button>
          </div>
          {input.trim() && suggestions.data?.length ? (
            <div className="suggestions">
              {suggestions.data
                .filter((s) => !skills.includes(s))
                .map((s) => (
                  <button type="button" key={s} onClick={() => add(s)}>
                    {s}
                    <Plus size={14} />
                  </button>
                ))}
            </div>
          ) : null}
        </div>
        <Button disabled={!role || save.isPending}>
          <Check />
          {save.isPending ? "Saving…" : "Save profile"}
        </Button>
        <span className="muted text-xs ml-3">
          Signed in as {session?.user.email}
        </span>
      </form>
    </Card>
  );
}
export default function ProfilePage() {
  const { session } = useAuth();
  const profile = useQuery({
    queryKey: ["profile", session?.user.id],
    queryFn: api.profile,
  });
  const overview = useQuery({
    queryKey: ["overview", ""],
    queryFn: () => api.overview(),
  });
  return (
    <>
      <PageHeading
        title="My profile"
        description="Customize your career goals and skills."
      />
      <Card className="p-6 flex items-center gap-4">
        <span className="avatar large">
          <UserRound size={25} />
        </span>
        <div>
          <h2>{session?.user.name}</h2>
          <p className="muted text-sm">{session?.user.email}</p>
        </div>
      </Card>
      {profile.isPending || overview.isPending ? (
        <Busy />
      ) : profile.error || overview.error ? (
        <Failure
          error={profile.error || overview.error}
          retry={() => {
            profile.refetch();
            overview.refetch();
          }}
        />
      ) : profile.data ? (
        <Editor
          key={session?.user.id}
          profile={profile.data}
          roles={
            overview.data?.jobsByRole
              .map((x) => x.label)
              .filter((x) => x !== "Unknown") ?? []
          }
        />
      ) : null}
    </>
  );
}
