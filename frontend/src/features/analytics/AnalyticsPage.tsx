import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BriefcaseBusiness,
  Layers3,
  IndianRupee,
  Globe2,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import type { CountItem } from "@/lib/types";
import { number } from "@/lib/utils";
import { PageHeading, Busy, Failure, Select, Empty } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
const colors = ["#0f766e", "#5c9d99", "#a5c9c6", "#cbd5e1", "#94a3b8"];
export function DemandBars({
  items,
  total,
}: {
  items: CountItem[];
  total?: number;
}) {
  const max = Math.max(1, ...items.map((x) => x.count));
  return items.length ? (
    <div className="space-y-3">
      {items.map((x) => (
        <div key={x.label}>
          <div className="flex justify-between text-sm mb-1.5">
            <span className="font-medium capitalize">{x.label}</span>
            <span className="text-muted-foreground tabular-nums">
              {number(x.count)}
              {total !== undefined && total > 0 ? " / " + total : ""}
            </span>
          </div>
          <div className="track">
            <div
              className="bar"
              style={{
                width:
                  (x.count /
                    (total && total > 0 ? Math.max(total, x.count) : max)) *
                    100 +
                  "%",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  ) : (
    <p className="muted text-sm">No data available.</p>
  );
}
export function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="chart-card">
      <h2>{title}</h2>
      {subtitle && <p className="chart-subtitle">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </Card>
  );
}
export default function AnalyticsPage() {
  const [role, setRole] = useState("");
  const all = useQuery({
    queryKey: ["overview", ""],
    queryFn: () => api.overview(),
  });
  const filtered = useQuery({
    queryKey: ["overview", role],
    queryFn: () => api.overview(role),
  });
  const data = filtered.data;
  const roles =
    all.data?.jobsByRole.map((x) => x.label).filter((x) => x !== "Unknown") ??
    [];
  const remote =
    data?.workModeDistribution.find((x) => x.label.toLowerCase() === "remote")
      ?.count ?? 0;
  const metrics = data
    ? [
        {
          label: "Job listings",
          value: number(data.totalJobs),
          detail: "In the collected dataset",
          icon: BriefcaseBusiness,
        },
        {
          label: "Unique skills",
          value: number(data.uniqueSkills),
          detail: "Across selected listings",
          icon: Layers3,
        },
        {
          label: "Advertised salary",
          value:
            data.averageSalaryLpa == null
              ? "—"
              : `₹${data.averageSalaryLpa} LPA`,
          detail: data.salarySampleCount + " disclosed salary ranges",
          icon: IndianRupee,
        },
        {
          label: "Remote listings",
          value: data.totalJobs
            ? Math.round((remote / data.totalJobs) * 100) + "%"
            : "—",
          detail: remote + " listed as remote",
          icon: Globe2,
        },
      ]
    : [];
  return (
    <>
      <PageHeading
        title="Market overview"
        description="Understand job demand and the skills shaping your next move."
        action={
          <div className="flex gap-2">
            <Select
              label="Role"
              placeholder="All roles"
              options={roles}
              value={role}
              onChange={setRole}
            />
            <Button
              variant="outline"
              size="icon"
              aria-label="Reload analytics"
              onClick={() => filtered.refetch()}
            >
              <RefreshCw />
            </Button>
          </div>
        }
      />
      <div className="dataset-banner">
        <span className="status-dot" /> Historical dataset · May 2026{" "}
        <span className="hidden sm:inline">
          — insights reflect collected listings, not the entire market.
        </span>
      </div>
      {filtered.isPending ? (
        <Busy />
      ) : filtered.error ? (
        <Failure error={filtered.error} retry={() => filtered.refetch()} />
      ) : data ? (
        <>
          <div className="metrics-grid">
            {metrics.map(({ label, value, detail, icon: Icon }) => (
              <Card key={label} className="metric">
                <div className="flex justify-between items-center">
                  <span className="metric-label">{label}</span>
                  <span className="metric-icon">
                    <Icon size={18} />
                  </span>
                </div>
                <strong>{value}</strong>
                <span className="muted text-xs">{detail}</span>
              </Card>
            ))}
          </div>
          {data.totalJobs === 0 ? (
            <Empty title="No listings for this role" />
          ) : (
            <>
              <div className="dashboard-grid">
                <ChartCard
                  title="Top skills in demand"
                  subtitle="Number of listings mentioning each skill"
                >
                  <DemandBars items={data.topSkills} />
                </ChartCard>
                <ChartCard
                  title="Jobs by role"
                  subtitle="Distribution across career categories"
                >
                  <div className="chart-height">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={data.jobsByRole}
                        layout="vertical"
                        margin={{ left: 5, right: 15 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          horizontal={false}
                          stroke="#e6edec"
                        />
                        <XAxis
                          type="number"
                          allowDecimals={false}
                          fontSize={11}
                        />
                        <YAxis
                          type="category"
                          dataKey="label"
                          width={118}
                          tick={{ fontSize: 11 }}
                        />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          name="Listings"
                          fill="#0f766e"
                          radius={[0, 4, 4, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </ChartCard>
                <ChartCard
                  title="Top locations"
                  subtitle="Listings by normalized city"
                >
                  <DemandBars items={data.jobsByCity.slice(0, 8)} />
                </ChartCard>
                <ChartCard
                  title="Work arrangement"
                  subtitle="Includes unspecified work modes"
                >
                  <div className="flex flex-wrap items-center gap-6">
                    <div className="h-52 w-full sm:w-[48%]">
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie
                            data={data.workModeDistribution}
                            dataKey="count"
                            nameKey="label"
                            innerRadius="58%"
                            outerRadius="85%"
                            paddingAngle={2}
                          >
                            {data.workModeDistribution.map((x, i) => (
                              <Cell
                                key={x.label}
                                fill={colors[i % colors.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex-1 space-y-3 min-w-[120px]">
                      {data.workModeDistribution.map((x, i) => (
                        <div
                          key={x.label}
                          className="flex items-center gap-2 text-sm"
                        >
                          <span
                            className="legend-dot"
                            style={{ background: colors[i % colors.length] }}
                          />
                          <span className="flex-1">{x.label}</span>
                          <strong>{x.count}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </ChartCard>
              </div>
            </>
          )}
          <Card className="p-5 flex flex-wrap justify-between gap-4 items-center">
            <div>
              <h2 className="font-semibold">Put insights into action</h2>
              <p className="muted text-sm mt-1">
                Compare your skills with what employers are asking for.
              </p>
            </div>
            <Button asChild>
              <Link to="/skill-gap">
                Explore skill gap <ArrowUpRight />
              </Link>
            </Button>
          </Card>
        </>
      ) : null}
    </>
  );
}
