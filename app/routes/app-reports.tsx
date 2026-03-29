import type { Route } from "./+types/app-reports";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Reports" },
    { name: "description", content: "Authenticated reports route" },
  ];
}

export default function AppReports() {
  return (
    <section>
      <h1>Reports</h1>
      <p>Protected reports content is rendered for /app/reports.</p>
    </section>
  );
}
