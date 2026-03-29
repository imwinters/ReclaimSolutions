import type { Route } from "./+types/app-settings";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Settings" },
    { name: "description", content: "Authenticated settings route" },
  ];
}

export default function AppSettings() {
  return (
    <section>
      <h1>Settings</h1>
      <p>Protected settings content is rendered for /app/settings.</p>
    </section>
  );
}
