import type { Route } from "./+types/anonymous";
import Button from "@mui/material/Button";
import { useAuth } from "../auth/AuthProvider";
import { useNavigate } from "react-router";
import { useEffect } from "react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Anonymous() {
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading } = useAuth();

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate("/app", { replace: true });
    }
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) {
    return null;
  }

  return (
    <main style={{ padding: "1.5rem", display: "grid", gap: "0.75rem" }}>
      <h1>Anonymous Area</h1>
      <p>You are not signed in. Click below to sign in with Microsoft.</p>
      <Button variant="contained" onClick={login}>Sign In</Button>
    </main>
  );
}
