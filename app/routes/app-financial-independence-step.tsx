import type { Route } from "./+types/app-financial-independence-step";
import { useNavigate, useParams } from "react-router";
import { useAuth } from "../auth/AuthProvider";
import { useEffect } from "react";
import { Alert, Box, Button, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import {
  financialIndependenceSteps,
  findFinancialIndependenceStep,
} from "../components/financial-independence/config";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Financial Independence Step" },
    { name: "description", content: "Financial independence planning step" },
  ];
}

export default function AppFinancialIndependenceStep() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();
  const { stepSlug } = useParams();
  const step = stepSlug ? findFinancialIndependenceStep(stepSlug) : undefined;

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/anonymous", { replace: true });
    }
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) {
    return null;
  }

  if (!step) {
    return (
      <section>
        <Typography variant="h4" gutterBottom>
          Step not found
        </Typography>
        <Button variant="contained" onClick={() => navigate("/app")}>Back to dashboard</Button>
      </section>
    );
  }

  return (
    <section>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ xs: "flex-start", sm: "center" }} sx={{ mb: 3 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="overline" color="text.secondary">
            {step.tabLabel}
          </Typography>
          <Typography variant="h4" gutterBottom>
            {step.title}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {step.summary}
          </Typography>
        </Box>
        <Button variant="outlined" onClick={() => navigate("/app")}>Back to dashboard</Button>
      </Stack>

      {step.foundation && (
        <Alert severity="info" sx={{ mb: 3 }}>
          This step comes first. Complete it before moving deeper into the plan.
        </Alert>
      )}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Approaches
          </Typography>
          {step.options.length > 0 ? (
            <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" } }}>
              {step.options.map((option) => (
                <Card key={option.value} variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom>
                      {option.label}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {option.description}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              This step is primarily about getting organized and building the right foundation.
            </Typography>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Tool Workspace
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {step.toolDescription}
              </Typography>
            </Box>
            {step.toolComingSoon ? (
              <Chip label="Coming soon" color="warning" variant="outlined" />
            ) : (
              <Chip label="Ready for next build" color="success" variant="outlined" />
            )}
          </Stack>
        </CardContent>
      </Card>

      <Box sx={{ mt: 3 }}>
        <Typography variant="caption" color="text.secondary">
          Available pages: {financialIndependenceSteps.map((item) => item.title).join(" • ")}
        </Typography>
      </Box>
    </section>
  );
}