import type { ReactNode } from "react";
import { AlertCircle, Inbox, Loader2, RefreshCw } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
export function PageHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function Busy() {
  return (
    <div role="status" className="grid gap-4" aria-label="Loading">
      <div className="h-24 animate-pulse rounded-lg border bg-white" />
      <div className="h-52 animate-pulse rounded-lg border bg-white" />
      <div className="sr-only">
        <Loader2 />
        Loading
      </div>
    </div>
  );
}
export function Failure({
  error,
  retry,
}: {
  error: unknown;
  retry?: () => void;
}) {
  return (
    <Card className="p-8 text-center">
      <AlertCircle className="mx-auto mb-3 text-red-600" size={28} />
      <h3 className="font-semibold">Unable to load data</h3>
      <p className="my-2 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : "Something went wrong."}
      </p>
      {retry && (
        <Button variant="outline" onClick={retry}>
          <RefreshCw />
          Try again
        </Button>
      )}
    </Card>
  );
}
export function Empty({
  title,
  detail,
  action,
}: {
  title: string;
  detail?: string;
  action?: ReactNode;
}) {
  return (
    <Card className="p-10 text-center">
      <Inbox size={30} className="mx-auto mb-3 text-slate-400" />
      <h3 className="font-semibold">{title}</h3>
      {detail && <p className="mt-1 text-sm text-muted-foreground">{detail}</p>}
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}
export function Pill({ children }: { children: ReactNode }) {
  return <span className="pill">{children}</span>;
}
export function Select({
  value,
  onChange,
  options,
  label,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  label: string;
  placeholder?: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="select"
    >
      <option value="">{placeholder || "Select " + label.toLowerCase()}</option>
      {options.map((x) => (
        <option key={x} value={x}>
          {x}
        </option>
      ))}
    </select>
  );
}
