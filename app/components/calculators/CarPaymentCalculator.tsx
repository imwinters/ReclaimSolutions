import { useState } from "react";
import {
  Card,
  CardContent,
  TextField,
  Button,
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";

type FeeMode = "detailed" | "combined";
type DownPaymentMode = "amount" | "percent";

interface GrowthPoint {
  month: number;
  year: number;
  financeValue: number;
  cashValue: number;
}

interface CalculationResult {
  outTheDoorPrice: number;
  totalFees: number;
  downPaymentAmount: number;
  financedPrincipal: number;
  monthlyPayment: number;
  totalInstallmentPayments: number;
  totalLoanCost: number;
  totalInterest: number;
  investmentInitial: number;
  investmentFinal: number;
  investmentGain: number;
  cashScenarioMonthlyInvestment: number;
  cashScenarioTotalContributions: number;
  cashScenarioInvestmentFinal: number;
  cashScenarioInvestmentGain: number;
  netDifferenceVsCash: number;
  growthPoints: GrowthPoint[];
}

const parseOrZero = (value: string) => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

const formatCurrencyCompact = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const chartWidth = 760;
const chartHeight = 280;
const chartPadding = 44;

const getLinePoints = (
  points: GrowthPoint[],
  maxYear: number,
  maxValue: number,
  key: "financeValue" | "cashValue",
) => {
  if (points.length === 0) {
    return "";
  }

  return points
    .map((point) => {
      const x =
        chartPadding +
        (point.year / Math.max(maxYear, 1)) * (chartWidth - chartPadding * 2);
      const y =
        chartHeight -
        chartPadding -
        (point[key] / Math.max(maxValue, 1)) * (chartHeight - chartPadding * 2);
      return `${x},${y}`;
    })
    .join(" ");
};

export function CarPaymentCalculator() {
  const [feeMode, setFeeMode] = useState<FeeMode>("combined");
  const [downPaymentMode, setDownPaymentMode] = useState<DownPaymentMode>("amount");
  const [carPrice, setCarPrice] = useState("");
  const [downPayment, setDownPayment] = useState("");
  const [rate, setRate] = useState("");
  const [months, setMonths] = useState("");
  const [taxRate, setTaxRate] = useState("");
  const [titleFee, setTitleFee] = useState("");
  const [licenseFee, setLicenseFee] = useState("");
  const [registrationFee, setRegistrationFee] = useState("");
  const [combinedFees, setCombinedFees] = useState("");
  const [annualReturnRate, setAnnualReturnRate] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResult | null>(null);

  const calculate = () => {
    const baseCarPrice = parseOrZero(carPrice);
    const downPaymentInput = parseOrZero(downPayment);
    const apr = parseOrZero(rate);
    const termMonths = Math.round(parseOrZero(months));
    const expectedAnnualReturn = parseOrZero(annualReturnRate);

    if (baseCarPrice <= 0) {
      setErrorMessage("Car price must be greater than $0.");
      setResult(null);
      return;
    }

    if (downPaymentInput < 0 || apr < 0 || expectedAnnualReturn < 0) {
      setErrorMessage("Down payment, APR, and expected return cannot be negative.");
      setResult(null);
      return;
    }

    if (!Number.isFinite(termMonths) || termMonths <= 0) {
      setErrorMessage("Loan term must be a whole number greater than 0 months.");
      setResult(null);
      return;
    }

    const normalizedTaxRate = parseOrZero(taxRate);
    const normalizedTitleFee = parseOrZero(titleFee);
    const normalizedLicenseFee = parseOrZero(licenseFee);
    const normalizedRegistrationFee = parseOrZero(registrationFee);
    const normalizedCombinedFees = parseOrZero(combinedFees);

    if (
      normalizedTaxRate < 0 ||
      normalizedTitleFee < 0 ||
      normalizedLicenseFee < 0 ||
      normalizedRegistrationFee < 0 ||
      normalizedCombinedFees < 0
    ) {
      setErrorMessage("Tax and fee inputs cannot be negative.");
      setResult(null);
      return;
    }

    const feesFromDetailed =
      (baseCarPrice * normalizedTaxRate) / 100 +
      normalizedTitleFee +
      normalizedLicenseFee +
      normalizedRegistrationFee;
    const totalFees = feeMode === "detailed" ? feesFromDetailed : normalizedCombinedFees;
    const outTheDoorPrice = baseCarPrice + totalFees;

    if (downPaymentMode === "percent" && downPaymentInput > 100) {
      setErrorMessage("Down payment percentage cannot exceed 100%.");
      setResult(null);
      return;
    }

    const down =
      downPaymentMode === "percent"
        ? outTheDoorPrice * (downPaymentInput / 100)
        : downPaymentInput;

    if (down > outTheDoorPrice) {
      setErrorMessage("Down payment cannot exceed the out-the-door price.");
      setResult(null);
      return;
    }

    const financedPrincipal = Math.max(0, outTheDoorPrice - down);
    const monthlyRate = apr / 100 / 12;

    const monthlyPayment =
      financedPrincipal === 0
        ? 0
        : monthlyRate === 0
          ? financedPrincipal / termMonths
          :
            (financedPrincipal *
              (monthlyRate * Math.pow(1 + monthlyRate, termMonths))) /
            (Math.pow(1 + monthlyRate, termMonths) - 1);

    let remainingBalance = financedPrincipal;
    let totalInstallmentPayments = 0;

    for (let paymentNumber = 1; paymentNumber <= termMonths; paymentNumber += 1) {
      if (remainingBalance <= 0) {
        break;
      }

      const interestPayment = remainingBalance * monthlyRate;
      let principalPayment = monthlyPayment - interestPayment;
      let paymentAmount = monthlyPayment;

      if (paymentNumber === termMonths || principalPayment > remainingBalance) {
        principalPayment = remainingBalance;
        paymentAmount = principalPayment + interestPayment;
      }

      const nextBalance = Math.max(0, remainingBalance - principalPayment);
      totalInstallmentPayments += paymentAmount;

      remainingBalance = nextBalance;
    }

    const totalLoanCost = down + totalInstallmentPayments;
    const totalInterest = Math.max(0, totalInstallmentPayments - financedPrincipal);

    const investmentInitial = financedPrincipal;
    const monthlyGrowthFactor = Math.exp((expectedAnnualReturn / 100) / 12);

    const growthPoints: GrowthPoint[] = [];
    let financeValue = investmentInitial;
    let cashValue = 0;

    growthPoints.push({
      month: 0,
      year: 0,
      financeValue,
      cashValue,
    });

    for (let month = 1; month <= termMonths; month += 1) {
      financeValue *= monthlyGrowthFactor;
      cashValue = cashValue * monthlyGrowthFactor + monthlyPayment;

      growthPoints.push({
        month,
        year: month / 12,
        financeValue,
        cashValue,
      });
    }

    const investmentFinal = financeValue;
    const investmentGain = investmentFinal - investmentInitial;
    const cashScenarioInvestmentFinal = cashValue;

    const cashScenarioTotalContributions = monthlyPayment * termMonths;
    const cashScenarioInvestmentGain =
      cashScenarioInvestmentFinal - cashScenarioTotalContributions;

    // Positive means financing + investing outperformed paying cash by end of loan term.
    const netDifferenceVsCash = investmentFinal - cashScenarioInvestmentFinal;

    setErrorMessage(null);
    setResult({
      outTheDoorPrice,
      totalFees,
      downPaymentAmount: down,
      financedPrincipal,
      monthlyPayment,
      totalInstallmentPayments,
      totalLoanCost,
      totalInterest,
      investmentInitial,
      investmentFinal,
      investmentGain,
      cashScenarioMonthlyInvestment: monthlyPayment,
      cashScenarioTotalContributions,
      cashScenarioInvestmentFinal,
      cashScenarioInvestmentGain,
      netDifferenceVsCash,
      growthPoints,
    });
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Car Payment & Investment Comparison
        </Typography>
        <Box
          sx={{
            mt: 1,
            display: "grid",
            gap: 2,
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          }}
        >
          <Box
            sx={{
              p: 2,
              borderRadius: 1,
              border: 1,
              borderColor: "divider",
              display: "grid",
              gap: 2,
              gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
            }}
          >
            <Typography variant="subtitle2" sx={{ gridColumn: "1 / -1" }}>
              Car Purchase Inputs
            </Typography>
            <TextField
              fullWidth
              label="Car Price"
              type="number"
              value={carPrice}
              onChange={(e) => setCarPrice(e.target.value)}
              variant="outlined"
            />
            <Box
              sx={{
                display: "flex",
                gap: 1,
                alignItems: "flex-start",
                flexWrap: { xs: "wrap", sm: "nowrap" },
                gridColumn: { xs: "1", md: "auto" },
              }}
            >
              <TextField
                fullWidth
                label={downPaymentMode === "amount" ? "Down Payment ($)" : "Down Payment (%)"}
                type="number"
                value={downPayment}
                onChange={(e) => setDownPayment(e.target.value)}
                variant="outlined"
                helperText={
                  downPaymentMode === "percent"
                    ? "Applied to the out-the-door price"
                    : undefined
                }
              />
              <ToggleButtonGroup
                exclusive
                value={downPaymentMode}
                onChange={(_, nextMode: DownPaymentMode | null) => {
                  if (nextMode) {
                    setDownPaymentMode(nextMode);
                  }
                }}
                size="small"
                aria-label="down payment mode"
                sx={{ mt: 1 }}
              >
                <ToggleButton value="amount" aria-label="dollar amount mode">
                  $
                </ToggleButton>
                <ToggleButton value="percent" aria-label="percentage mode">
                  %
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
            <TextField
              fullWidth
              label="Annual Interest Rate (APR %)"
              type="number"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              variant="outlined"
            />
            <TextField
              fullWidth
              label="Loan Term (Months)"
              type="number"
              value={months}
              onChange={(e) => setMonths(e.target.value)}
              variant="outlined"
            />

            <FormControl fullWidth sx={{ gridColumn: "1 / -1" }}>
              <InputLabel id="fee-mode-label">Tax & Fee Input Mode</InputLabel>
              <Select
                labelId="fee-mode-label"
                label="Tax & Fee Input Mode"
                value={feeMode}
                onChange={(e) => setFeeMode(e.target.value as FeeMode)}
              >
                <MenuItem value="detailed">Detailed (Tax + Title/License/Registration)</MenuItem>
                <MenuItem value="combined">Combined Total Fees</MenuItem>
              </Select>
            </FormControl>

            {feeMode === "detailed" ? (
              <>
                <TextField
                  fullWidth
                  label="Sales Tax (%)"
                  type="number"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  variant="outlined"
                />
                <TextField
                  fullWidth
                  label="Title Fee"
                  type="number"
                  value={titleFee}
                  onChange={(e) => setTitleFee(e.target.value)}
                  variant="outlined"
                />
                <TextField
                  fullWidth
                  label="License Fee"
                  type="number"
                  value={licenseFee}
                  onChange={(e) => setLicenseFee(e.target.value)}
                  variant="outlined"
                />
                <TextField
                  fullWidth
                  label="Registration Fee"
                  type="number"
                  value={registrationFee}
                  onChange={(e) => setRegistrationFee(e.target.value)}
                  variant="outlined"
                />
              </>
            ) : (
              <TextField
                fullWidth
                label="Total Tax/Title/License/Registration Fees"
                type="number"
                value={combinedFees}
                onChange={(e) => setCombinedFees(e.target.value)}
                variant="outlined"
                sx={{ gridColumn: "1 / -1" }}
              />
            )}
          </Box>

          <Box
            sx={{
              p: 2,
              borderRadius: 1,
              border: 1,
              borderColor: "divider",
              display: "grid",
              gap: 2,
              gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
              alignContent: "start",
            }}
          >
            <Typography variant="subtitle2" sx={{ gridColumn: "1 / -1" }}>
              Investment Inputs
            </Typography>
            <TextField
              fullWidth
              label="Annual Return (%)"
              type="number"
              value={annualReturnRate}
              onChange={(e) => setAnnualReturnRate(e.target.value)}
              variant="outlined"
              helperText="Continuous compounding over loan term"
              sx={{ gridColumn: "1 / -1" }}
            />
          </Box>

          <Box sx={{ gridColumn: { xs: "1", md: "1 / span 2" } }}>
            <Button variant="contained" onClick={calculate}>
              Calculate
            </Button>
          </Box>

          {errorMessage && (
            <Box
              sx={{
                gridColumn: { xs: "1", md: "1 / span 2" },
                p: 2,
                borderRadius: 1,
                bgcolor: "error.light",
              }}
            >
              <Typography variant="body2">{errorMessage}</Typography>
            </Box>
          )}

          {result && (
            <Box
              sx={{
                gridColumn: { xs: "1", md: "1 / span 2" },
                display: "grid",
                gap: 2,
                gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
              }}
            >
              <Box
                sx={{
                  p: 2,
                  borderRadius: 1,
                  bgcolor: "primary.light",
                  display: "grid",
                  gap: 1,
                }}
              >
                <Typography variant="h5">Loan Details</Typography>
                <Typography variant="body2">
                  Monthly Payment: {formatCurrency(result.monthlyPayment)}
                </Typography>
                <Typography variant="body2">
                  Total Loan Cost: {formatCurrency(result.totalLoanCost)}
                </Typography>
              </Box>

              <Box
                sx={{
                  p: 2,
                  borderRadius: 1,
                  bgcolor: "secondary.light",
                  display: "grid",
                  gap: 1,
                }}
              >
                <Typography variant="h5">Scenario Comparison</Typography>
                <Typography variant="body2">
                  Finance + Invest Remaining Cash: {formatCurrency(result.investmentFinal)}
                </Typography>
                <Typography variant="body2">
                  Pay Cash + Invest Monthly Payment Amount: {formatCurrency(result.cashScenarioInvestmentFinal)}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, mt: 1 }}>
                  Difference: {formatCurrency(result.netDifferenceVsCash)}
                </Typography>
              </Box>

              <Box
                sx={{
                  p: 2,
                  borderRadius: 1,
                  border: 1,
                  borderColor: "divider",
                  gridColumn: { xs: "1", md: "1 / span 2" },
                }}
              >
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Investment vs Cash Over Time
                </Typography>
                <Box sx={{ display: "flex", gap: 2, mb: 1, flexWrap: "wrap" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                    <Box sx={{ width: 12, height: 12, bgcolor: "#1976d2", borderRadius: "2px" }} />
                    <Typography variant="caption">Finance + Lump-Sum Invest</Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                    <Box sx={{ width: 12, height: 12, bgcolor: "#ed6c02", borderRadius: "2px" }} />
                    <Typography variant="caption">Pay Cash + Monthly Invest</Typography>
                  </Box>
                </Box>

                {result.growthPoints.length > 1 ? (
                  <Box component="svg" width="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
                    {(() => {
                      const maxYear =
                        result.growthPoints[result.growthPoints.length - 1]?.year ?? 0;
                      const maxValue = Math.max(
                        1,
                        ...result.growthPoints.map((point) =>
                          Math.max(point.financeValue, point.cashValue),
                        ),
                      );
                      const midValue = maxValue / 2;
                      const midYear = maxYear / 2;

                      const yForValue = (value: number) =>
                        chartHeight -
                        chartPadding -
                        (value / Math.max(maxValue, 1)) * (chartHeight - chartPadding * 2);

                      const xForYear = (year: number) =>
                        chartPadding +
                        (year / Math.max(maxYear, 1)) * (chartWidth - chartPadding * 2);

                      return (
                        <>
                          <line
                            x1={chartPadding}
                            y1={chartHeight - chartPadding}
                            x2={chartWidth - chartPadding}
                            y2={chartHeight - chartPadding}
                            stroke="currentColor"
                            strokeOpacity="0.35"
                          />
                          <line
                            x1={chartPadding}
                            y1={chartPadding}
                            x2={chartPadding}
                            y2={chartHeight - chartPadding}
                            stroke="currentColor"
                            strokeOpacity="0.35"
                          />
                          <line
                            x1={chartPadding}
                            y1={yForValue(midValue)}
                            x2={chartWidth - chartPadding}
                            y2={yForValue(midValue)}
                            stroke="currentColor"
                            strokeOpacity="0.15"
                          />
                          <line
                            x1={xForYear(midYear)}
                            y1={chartPadding}
                            x2={xForYear(midYear)}
                            y2={chartHeight - chartPadding}
                            stroke="currentColor"
                            strokeOpacity="0.15"
                          />

                          <polyline
                            fill="none"
                            stroke="#1976d2"
                            strokeWidth="3"
                            points={getLinePoints(
                              result.growthPoints,
                              maxYear,
                              maxValue,
                              "financeValue",
                            )}
                          />
                          <polyline
                            fill="none"
                            stroke="#ed6c02"
                            strokeWidth="3"
                            points={getLinePoints(
                              result.growthPoints,
                              maxYear,
                              maxValue,
                              "cashValue",
                            )}
                          />

                          <text x={6} y={chartPadding + 4} fontSize="11" fill="currentColor">
                            {formatCurrencyCompact(maxValue)}
                          </text>
                          <text x={6} y={yForValue(midValue) + 4} fontSize="11" fill="currentColor">
                            {formatCurrencyCompact(midValue)}
                          </text>
                          <text x={6} y={chartHeight - chartPadding + 4} fontSize="11" fill="currentColor">
                            $0
                          </text>
                          <text x={chartPadding} y={chartHeight - 8} fontSize="11" fill="currentColor">
                            0 yrs
                          </text>
                          <text
                            x={xForYear(midYear)}
                            y={chartHeight - 8}
                            fontSize="11"
                            textAnchor="middle"
                            fill="currentColor"
                          >
                            {midYear.toFixed(1)} yrs
                          </text>
                          <text
                            x={chartWidth - chartPadding}
                            y={chartHeight - 8}
                            fontSize="11"
                            textAnchor="end"
                            fill="currentColor"
                          >
                            {maxYear.toFixed(1)} yrs
                          </text>
                        </>
                      );
                    })()}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Enter values and calculate to see the scenario trend lines.
                  </Typography>
                )}
              </Box>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
