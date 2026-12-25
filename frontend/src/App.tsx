import {
  Navigate,
  Route,
  Routes,
  Outlet,
  useLocation,
  Link,
} from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/Layout";
import { useAuth } from "@/features/auth/session";
import AuthPage from "@/features/auth/AuthPage";
import AnalyticsPage from "@/features/analytics/AnalyticsPage";
import JobsPage, { JobDetailsPage } from "@/features/jobs/JobsPage";
import ProfilePage from "@/features/profile/ProfilePage";
import SkillGapPage from "@/features/skill-gap/SkillGapPage";
import SavedPage from "@/features/saved/SavedPage";
import ComparePage from "@/features/compare/ComparePage";
import { api } from "@/lib/api";
import { Busy, Empty, Failure, PageHeading } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
function Protected() {
  const { session } = useAuth(),
    location = useLocation();
  return session ? (
    <Outlet />
  ) : (
    <Navigate
      to="/login"
      state={{ from: location.pathname + location.search }}
      replace
    />
  );
}
function Admin() {
  const { session } = useAuth();
  const q = useQuery({
    queryKey: ["admin", session?.user.id],
    queryFn: api.admin,
    enabled: session?.user.role === "ADMIN",
  });
  if (session?.user.role !== "ADMIN")
    return <Empty title="Administrator access required" />;
  return (
    <>
      <PageHeading title="Administration" />
      {q.isPending ? (
        <Busy />
      ) : q.error ? (
        <Failure error={q.error} retry={() => q.refetch()} />
      ) : (
        <Card className="p-6">
          <h2>Administrator access confirmed</h2>
          <p className="muted mt-2">
            Data ingestion is managed outside this interface. Automated
            collection is not part of this release.
          </p>
        </Card>
      )}
    </>
  );
}
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage key="login" />} />
      <Route path="/register" element={<AuthPage key="register" />} />
      <Route element={<Layout />}>
        <Route index element={<AnalyticsPage />} />
        <Route path="jobs" element={<JobsPage />} />
        <Route path="jobs/:id" element={<JobDetailsPage />} />
        <Route path="compare" element={<ComparePage />} />
        <Route element={<Protected />}>
          <Route path="profile" element={<ProfilePage />} />
          <Route path="skill-gap" element={<SkillGapPage />} />
          <Route path="saved" element={<SavedPage />} />
          <Route path="admin" element={<Admin />} />
        </Route>
        <Route
          path="*"
          element={
            <Empty
              title="Page not found"
              action={
                <Button asChild>
                  <Link to="/">Back to overview</Link>
                </Button>
              }
            />
          }
        />
      </Route>
    </Routes>
  );
}
