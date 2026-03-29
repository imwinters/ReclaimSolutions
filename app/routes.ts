import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("anonymous", "routes/anonymous.tsx"),
    route("app", "routes/app-layout.tsx", [
        index("routes/app-dashboard.tsx"),
        route("financial-independence/:stepSlug", "routes/app-financial-independence-step.tsx"),
        route("reports", "routes/app-reports.tsx"),
        route("settings", "routes/app-settings.tsx"),
        route("tools", "routes/app-tools.tsx"),
    ]),

] satisfies RouteConfig;
