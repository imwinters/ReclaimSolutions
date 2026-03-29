import type { Route } from "./+types/app-dashboard";
import { useNavigate } from "react-router";
import { useAuth } from "../auth/AuthProvider";
import { SyntheticEvent, useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import {
  financialIndependenceSteps,
  selectableFinancialIndependenceSteps,
} from "../components/financial-independence/config";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard" },
    { name: "description", content: "Authenticated dashboard route" },
  ];
}

export default function AppDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();
  const [selectedTab, setSelectedTab] = useState(0);
  const [stepSelections, setStepSelections] = useState<Record<string, string>>({});

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/anonymous", { replace: true });
    }
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) {
    return null;
  }

  const completedSteps = useMemo(
    () =>
      selectableFinancialIndependenceSteps.filter(
        (step) => Boolean(stepSelections[step.slug]),
      ).length,
    [stepSelections],
  );
  const progressValue =
    selectableFinancialIndependenceSteps.length === 0
      ? 0
      : (completedSteps / selectableFinancialIndependenceSteps.length) * 100;
  const activeStep = financialIndependenceSteps[selectedTab] ?? financialIndependenceSteps[0];

  const activeSelectionLabel =
    activeStep.options.find((option) => option.value === stepSelections[activeStep.slug])?.label ??
    null;

  const handleTabChange = (_event: SyntheticEvent, nextTab: number) => {
    setSelectedTab(nextTab);
  };

  const handleOptionSelect = (stepSlug: string, optionValue: string) => {
    setStepSelections((currentSelections) => ({
      ...currentSelections,
      [stepSlug]: optionValue,
    }));
  };

  return (
    <section>
      <Typography variant="h4" gutterBottom>
        Financial Independence Tracker
      </Typography>

      <Typography variant="body1" sx={{ mb: 3, maxWidth: 900 }}>
        Work through the major personal finance steps in order and open a dedicated page for each one as you build tools around it.
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ xs: "flex-start", md: "center" }}>
            <Box sx={{ flex: 1, width: "100%" }}>
              <Typography variant="subtitle1">Progress</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {completedSteps} of {selectableFinancialIndependenceSteps.length} selectable steps chosen
              </Typography>
              <LinearProgress variant="determinate" value={progressValue} sx={{ height: 10, borderRadius: 999 }} />
            </Box>
            <Chip label={`${Math.round(progressValue)}% complete`} color="primary" />
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Tabs
            value={selectedTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ mb: 3 }}
          >
            {financialIndependenceSteps.map((step) => (
              <Tab key={step.slug} label={step.tabLabel} />
            ))}
          </Tabs>

          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            sx={{ mb: 3 }}
          >
            <Box>
              <Typography variant="h5" gutterBottom>
                {activeStep.title}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {activeStep.summary}
              </Typography>
            </Box>

            {activeStep.toolComingSoon ? (
              <Chip label="Tool page coming soon" color="warning" variant="outlined" />
            ) : activeSelectionLabel ? (
              <Chip label={`Selected: ${activeSelectionLabel}`} color="success" />
            ) : (
              <Chip label="No approach selected" variant="outlined" />
            )}
          </Stack>

          {activeStep.options.length > 0 ? (
            <Box
              sx={{
                display: "grid",
                gap: 2,
                gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                mb: 3,
              }}
            >
              {activeStep.options.map((option) => {
                const isSelected = stepSelections[activeStep.slug] === option.value;

                return (
                  <Card
                    key={option.value}
                    variant="outlined"
                    sx={{
                      borderColor: isSelected ? "primary.main" : "divider",
                      borderWidth: isSelected ? 2 : 1,
                    }}
                  >
                    <CardContent>
                      <Stack spacing={1.5}>
                        <Typography variant="subtitle1">{option.label}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {option.description}
                        </Typography>
                        <Box>
                          <Button
                            variant={isSelected ? "contained" : "outlined"}
                            onClick={() => handleOptionSelect(activeStep.slug, option.value)}
                          >
                            {isSelected ? "Selected" : "Choose approach"}
                          </Button>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                );
              })}
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {activeStep.foundation
                ? "Complete this foundation step before spending time on the others."
                : "This tab is an overview of the roadmap and where each tool page will live."}
            </Typography>
          )}

          <Button
            variant="contained"
            onClick={() => navigate(`/app/financial-independence/${activeStep.slug}`)}
          >
            {activeStep.toolLabel}
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
