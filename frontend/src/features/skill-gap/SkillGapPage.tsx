import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Target, CheckCircle2, BookOpen, ArrowUpRight } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "../auth/session";
import { PageHeading, Busy, Failure, Empty, Pill } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DemandBars } from "../analytics/AnalyticsPage";
export default function SkillGapPage() {
  const { session } = useAuth();
  const q = useQuery({ queryKey: ["gap", session?.user.id], queryFn: api.gap });
  const data = q.data;
  return (
    <>
      <PageHeading
        title="Skill gap analysis"
        description="See how your skills align with the most requested skills for your target role."
        action={
          <Button asChild variant="outline">
            <Link to="/profile">
              Edit career profile
              <ArrowUpRight />
            </Link>
          </Button>
        }
      />
      {q.isPending ? (
        <Busy />
      ) : q.error ? (
        <Failure error={q.error} retry={() => q.refetch()} />
      ) : data && !data.targetRole ? (
        <Empty
          title="Set your career goal first"
          detail="Create a profile to get your personalized skill report."
          action={
            <Button asChild>
              <Link to="/profile">Set up profile</Link>
            </Button>
          }
        />
      ) : data ? (
        <>
          <Card className="p-6">
            <div className="flex flex-wrap gap-6 items-center">
              <div
                className="coverage-ring"
                style={{
                  background: `conic-gradient(#0f766e ${data.coveragePercentage ?? 0}%,#e8eeed 0)`,
                }}
              >
                <div>
                  <strong>
                    {data.coveragePercentage == null
                      ? "—"
                      : data.coveragePercentage + "%"}
                  </strong>
                  <span>Coverage</span>
                </div>
              </div>
              <div className="flex-1 min-w-[220px]">
                <p className="muted text-sm">TARGET ROLE</p>
                <h2 className="text-xl mt-1">{data.targetRole}</h2>
                <p className="muted text-sm mt-2">
                  Based on {data.totalJobs} collected listings and{" "}
                  {data.evaluatedSkills} evaluated skills. Coverage is not a
                  hiring probability.
                </p>
                <div className="flex gap-2 mt-4">
                  <Pill>
                    <Target size={14} />
                    {data.evaluatedSkills} evaluated
                  </Pill>
                  <Pill>
                    <CheckCircle2 size={14} />
                    {data.matchedCount} matched
                  </Pill>
                </div>
              </div>
            </div>
          </Card>
          {data.evaluatedSkills === 0 ? (
            <Empty
              title="Not enough market data"
              detail="Choose a role with available listings."
            />
          ) : (
            <div className="dashboard-grid">
              <Card className="p-6">
                <h2 className="flex items-center gap-2">
                  <CheckCircle2 className="text-teal-700" />
                  Matched skills
                </h2>
                <div className="mt-5">
                  <DemandBars
                    items={data.matchedSkills}
                    total={data.totalJobs}
                  />
                </div>
              </Card>
              <Card className="p-6">
                <h2 className="flex items-center gap-2">
                  <BookOpen className="text-amber-600" />
                  Skills to learn
                </h2>
                <p className="muted text-sm mt-1">
                  Ranked by number of listings mentioning each skill.
                </p>
                <div className="mt-5">
                  <DemandBars
                    items={data.missingSkills}
                    total={data.totalJobs}
                  />
                </div>
              </Card>
            </div>
          )}
        </>
      ) : null}
    </>
  );
}
