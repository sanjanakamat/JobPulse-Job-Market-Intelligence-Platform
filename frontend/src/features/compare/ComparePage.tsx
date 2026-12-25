import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, ArrowLeftRight } from "lucide-react";
import { api } from "@/lib/api";
import { number } from "@/lib/utils";
import { PageHeading, Select, Busy, Failure, Empty } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DemandBars } from "../analytics/AnalyticsPage";
export default function ComparePage() {
  const [a, setA] = useState(""),
    [b, setB] = useState("");
  const all = useQuery({
    queryKey: ["overview", ""],
    queryFn: () => api.overview(),
  });
  const roles =
    all.data?.jobsByRole.map((x) => x.label).filter((x) => x !== "Unknown") ??
    [];
  const role1 = a || roles[0] || "",
    role2 = b || roles[1] || "";
  const valid = !!role1 && !!role2 && role1 !== role2;
  const q = useQuery({
    queryKey: ["compare", role1, role2],
    queryFn: () => api.compare(role1, role2),
    enabled: valid,
  });
  const data = q.data;
  const summaries = data ? [data.overview1, data.overview2] : [];
  const labels = data ? [data.role1, data.role2] : [];
  return (
    <>
      <PageHeading
        title="Compare roles"
        description="Explore the differences in demand, skills, and advertised salaries between two career paths."
      />
      <Card className="p-5">
        <div className="compare-select">
          <label className="field">
            First role
            <Select
              label="First role"
              options={roles}
              value={role1}
              onChange={setA}
            />
          </label>
          <Button
            variant="outline"
            size="icon"
            aria-label="Swap roles"
            onClick={() => {
              setA(role2);
              setB(role1);
            }}
          >
            <ArrowLeftRight />
          </Button>
          <label className="field">
            Second role
            <Select
              label="Second role"
              options={roles}
              value={role2}
              onChange={setB}
            />
          </label>
        </div>
      </Card>
      {all.isPending ? (
        <Busy />
      ) : all.error ? (
        <Failure error={all.error} retry={() => all.refetch()} />
      ) : !valid ? (
        <Empty
          title="Choose two different roles"
          detail="Select distinct roles with available data."
        />
      ) : q.isPending ? (
        <Busy />
      ) : q.error ? (
        <Failure error={q.error} retry={() => q.refetch()} />
      ) : data ? (
        <>
          <div className="dashboard-grid">
            {summaries.map((x, i) => (
              <Card key={labels[i]} className="p-6">
                <div className="flex gap-2 items-center mb-5">
                  <span className="metric-icon">
                    <BarChart3 size={18} />
                  </span>
                  <h2>{labels[i]}</h2>
                </div>
                <div className="stat-list">
                  <div>
                    <span>Job listings</span>
                    <strong>{number(x.totalJobs)}</strong>
                  </div>
                  <div>
                    <span>Unique skills</span>
                    <strong>{number(x.uniqueSkills)}</strong>
                  </div>
                  <div>
                    <span>Mean advertised salary</span>
                    <strong>
                      {x.averageSalaryLpa == null
                        ? "Not disclosed"
                        : "₹" + x.averageSalaryLpa + " LPA"}
                    </strong>
                  </div>
                  <div>
                    <span>Salary sample size</span>
                    <strong>{x.salarySampleCount}</strong>
                  </div>
                </div>
                <h3 className="font-semibold mt-6 mb-4">
                  Most requested skills
                </h3>
                <DemandBars items={x.topSkills} total={x.totalJobs} />
                <h3 className="font-semibold mt-6 mb-4">Leading locations</h3>
                <DemandBars items={x.jobsByCity.slice(0, 5)} />
              </Card>
            ))}
          </div>
          <p className="muted text-sm">
            Comparison is based on the collected dataset, not market-wide
            estimates.
          </p>
        </>
      ) : null}
    </>
  );
}
