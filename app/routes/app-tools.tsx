import type { Route } from "./+types/app-reports";
import { useNavigate } from "react-router";
import { useAuth } from "../auth/AuthProvider";
import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import { InvestmentCalculator } from "../components/calculators/InvestmentCalculator";
import { PrintableTemplates } from "../components/calculators/PrintableTemplates";
import { MortgageCalculator } from "../components/calculators/MortgageCalculator";
import { CarPaymentCalculator } from "../components/calculators/CarPaymentCalculator";
import { LoanCalculator } from "../components/calculators/LoanCalculator";
import { RetirementCalculator } from "../components/calculators/RetirementCalculator";
import { SavingsGoalCalculator } from "../components/calculators/SavingsGoalCalculator";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Tools" },
    { name: "description", content: "Calculators and tools" },
  ];
}

type ToolOption = 
  | "investment" 
  | "templates" 
  | "mortgage" 
  | "car" 
  | "loan" 
  | "retirement" 
  | "savings";

const toolOptions: { value: ToolOption; label: string }[] = [
  { value: "investment", label: "Investment Calculator" },
  { value: "templates", label: "Printable Templates" },
  { value: "mortgage", label: "Mortgage Calculator" },
  { value: "car", label: "Car Payment Calculator" },
  { value: "loan", label: "Loan Calculator" },
  { value: "retirement", label: "Retirement Calculator" },
  { value: "savings", label: "Savings Goal Calculator" },
];


export default function AppTools() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();
  const [selectedTool, setSelectedTool] = useState<ToolOption>("investment");

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/anonymous", { replace: true });
    }
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) {
    return null;
  }

  const renderTool = () => {
    switch (selectedTool) {
      case "investment":
        return <InvestmentCalculator />;
      case "templates":
        return <PrintableTemplates />;
      case "mortgage":
        return <MortgageCalculator />;
      case "car":
        return <CarPaymentCalculator />;
      case "loan":
        return <LoanCalculator />;
      case "retirement":
        return <RetirementCalculator />;
      case "savings":
        return <SavingsGoalCalculator />;
      default:
        return <InvestmentCalculator />;
    }
  };

  return (
    <section>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Financial Tools & Calculators
      </Typography>

      <Box sx={{ mb: 3, maxWidth: 400 }}>
        <FormControl fullWidth>
          <InputLabel id="tool-select-label">Select a Tool</InputLabel>
          <Select
            labelId="tool-select-label"
            id="tool-select"
            value={selectedTool}
            label="Select a Tool"
            onChange={(e) => setSelectedTool(e.target.value as ToolOption)}
          >
            {toolOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Box sx={{ mt: 3 }}>
        {renderTool()}
      </Box>
    </section>
  );
}
