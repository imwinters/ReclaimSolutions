import type { Route } from "./+types/home";
import { useNavigate } from "react-router";
import { useAuth } from "../auth/AuthProvider";
import { useEffect } from "react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  // Wait for MSAL to fully determine auth state, then redirect
  useEffect(() => {
    // If still loading/checking auth, wait
    if (isLoading) {
      return;
    }

    // Otherwise redirect based on auth state
    if (isAuthenticated) {
      navigate("/app", { replace: true });
    } else {
      navigate("/anonymous", { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) {
    return null;
  }

  // Redirects via useEffect, so this shouldn't render
  return null;
}
