import { useState } from "react";
import {
  Card,
  CardContent,
  TextField,
  Button,
  Box,
  Typography,
} from "@mui/material";

export function LoanCalculator() {
  const [loanAmount, setLoanAmount] = useState("");
  const [rate, setRate] = useState("");
  const [months, setMonths] = useState("");
  const [monthlyPayment, setMonthlyPayment] = useState<number | null>(null);

  const calculate = () => {
    if (loanAmount && rate && months) {
      const principal = parseFloat(loanAmount);
      const monthlyRate = parseFloat(rate) / 100 / 12;
      const numPayments = parseFloat(months);

      if (monthlyRate === 0) {
        setMonthlyPayment(principal / numPayments);
      } else {
        const monthly =
          (principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
          (Math.pow(1 + monthlyRate, numPayments) - 1);
        setMonthlyPayment(monthly);
      }
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Loan Calculator
        </Typography>
        <Box sx={{ display: "grid", gap: 2, maxWidth: 400 }}>
          <TextField
            label="Loan Amount"
            type="number"
            value={loanAmount}
            onChange={(e) => setLoanAmount(e.target.value)}
            variant="outlined"
          />
          <TextField
            label="Annual Interest Rate (%)"
            type="number"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            variant="outlined"
          />
          <TextField
            label="Loan Term (Months)"
            type="number"
            value={months}
            onChange={(e) => setMonths(e.target.value)}
            variant="outlined"
          />
          <Button variant="contained" onClick={calculate}>
            Calculate
          </Button>
          {monthlyPayment !== null && (
            <Box sx={{ mt: 2, p: 2, bgcolor: "primary.light", borderRadius: 1 }}>
              <Typography variant="body2">
                Monthly Payment: ${monthlyPayment.toFixed(2)}
              </Typography>
              <Typography variant="body2">
                Total Amount Paid: ${(monthlyPayment * parseFloat(months)).toFixed(2)}
              </Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
