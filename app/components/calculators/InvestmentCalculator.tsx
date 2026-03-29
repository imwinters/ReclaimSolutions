import { useState } from "react";
import {
  Card,
  CardContent,
  TextField,
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";

type ContributionFrequency = "monthly" | "quarterly" | "annually";

interface GrowthPoint {
  month: number;
  year: number;
  balance: number;
}

interface CalculationResult {
  finalAmount: number;
  totalContributions: number;
  interestEarned: number;
  points: GrowthPoint[];
}

interface HoveredPoint {
  x: number;
  y: number;
  year: number;
  balance: number;
}

export function InvestmentCalculator() {
  const [principal, setPrincipal] = useState("");
  const [rate, setRate] = useState("");
  const [years, setYears] = useState("");
  const [contributionAmount, setContributionAmount] = useState("");
  const [contributionFrequency, setContributionFrequency] =
    useState<ContributionFrequency>("monthly");
  const [hoveredPoint, setHoveredPoint] = useState<HoveredPoint | null>(null);

  const parseOrZero = (value: string) => {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const calculateLiveResult = (): CalculationResult => {
    const p = Math.max(0, parseOrZero(principal));
    const annualRate = parseOrZero(rate) / 100;
    const totalYears = Math.max(0, parseOrZero(years));
    const periodicContribution = Math.max(0, parseOrZero(contributionAmount));

    const totalMonths = Math.round(totalYears * 12);
    const monthlyRate = annualRate / 12;

    let balance = p;
    let totalContributions = p;
    const points: GrowthPoint[] = [{ month: 0, year: 0, balance }];

    for (let month = 1; month <= totalMonths; month += 1) {
      balance *= 1 + monthlyRate;

      const shouldContribute =
        periodicContribution > 0 &&
        ((contributionFrequency === "monthly" && month % 1 === 0) ||
          (contributionFrequency === "quarterly" && month % 3 === 0) ||
          (contributionFrequency === "annually" && month % 12 === 0));

      if (shouldContribute) {
        balance += periodicContribution;
        totalContributions += periodicContribution;
      }

      if (month % 12 === 0 || month === totalMonths) {
        points.push({ month, year: month / 12, balance });
      }
    }

    return {
      finalAmount: balance,
      totalContributions,
      interestEarned: balance - totalContributions,
      points,
    };
  };

  const result = calculateLiveResult();

  const chartWidth = 720;
  const chartHeight = 260;
  const chartPadding = 44;

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);

  const getChartPoints = (
    points: GrowthPoint[],
    maxYear: number,
    maxBalance: number,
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
          (point.balance / maxBalance) * (chartHeight - chartPadding * 2);

        return `${x},${y}`;
      })
      .join(" ");
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Investment Growth Calculator
        </Typography>
        <Box
          sx={{
            mt: 1,
            display: "flex",
            gap: 3,
            flexWrap: "wrap",
            alignItems: "flex-start",
          }}
        >
          <Box sx={{ display: "grid", gap: 2, width: "100%", maxWidth: 320 }}>
            <TextField
              label="Principal Amount"
              type="number"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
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
              label="Years"
              type="number"
              value={years}
              onChange={(e) => setYears(e.target.value)}
              variant="outlined"
            />
            <TextField
              label="Contribution Amount"
              type="number"
              value={contributionAmount}
              onChange={(e) => setContributionAmount(e.target.value)}
              variant="outlined"
              helperText="Amount added at each contribution interval"
            />
            <FormControl fullWidth>
              <InputLabel id="contribution-frequency-label">
                Contribution Frequency
              </InputLabel>
              <Select
                labelId="contribution-frequency-label"
                label="Contribution Frequency"
                value={contributionFrequency}
                onChange={(e) =>
                  setContributionFrequency(e.target.value as ContributionFrequency)
                }
              >
                <MenuItem value="monthly">Monthly</MenuItem>
                <MenuItem value="quarterly">Quarterly</MenuItem>
                <MenuItem value="annually">Annually</MenuItem>
              </Select>
            </FormControl>
            <Box sx={{ mt: 0.5, p: 2, bgcolor: "primary.light", borderRadius: 1 }}>
              <Typography variant="body2">
                Final Amount: ${result.finalAmount.toFixed(2)}
              </Typography>
              <Typography variant="body2">
                Total Contributions: ${result.totalContributions.toFixed(2)}
              </Typography>
              <Typography variant="body2">
                Interest Earned: ${result.interestEarned.toFixed(2)}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ flex: 1, minWidth: 320 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Growth Over Time
            </Typography>
            <Box
              sx={{
                position: "relative",
                p: 1.5,
                border: 1,
                borderColor: "divider",
                borderRadius: 1,
                bgcolor: "background.paper",
              }}
            >
              {result.points.length > 1 ? (
                <>
                  <Box component="svg" width="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
                    {(() => {
                      const maxBalance = Math.max(
                        ...result.points.map((point) => point.balance),
                        1,
                      );
                      const midBalance = maxBalance / 2;
                      const maxYear = result.points[result.points.length - 1]?.year ?? 0;
                      const midYear = maxYear / 2;

                      const yForBalance = (balance: number) =>
                        chartHeight -
                        chartPadding -
                        (balance / maxBalance) * (chartHeight - chartPadding * 2);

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
                            y1={yForBalance(midBalance)}
                            x2={chartWidth - chartPadding}
                            y2={yForBalance(midBalance)}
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
                            stroke="currentColor"
                            strokeWidth="3"
                            points={getChartPoints(result.points, maxYear, maxBalance)}
                          />
                          {result.points.map((point) => {
                            const x = xForYear(point.year);
                            const y = yForBalance(point.balance);

                            return (
                              <g
                                key={`${point.month}-${point.year}`}
                                onMouseEnter={() =>
                                  setHoveredPoint({
                                    x,
                                    y,
                                    year: point.year,
                                    balance: point.balance,
                                  })
                                }
                                onMouseLeave={() => setHoveredPoint(null)}
                              >
                                <circle cx={x} cy={y} r="4" fill="currentColor" opacity="0.9" />
                                <circle cx={x} cy={y} r="11" fill="transparent" />
                              </g>
                            );
                          })}
                          <text x={6} y={chartPadding + 4} fontSize="11" fill="currentColor">
                            {formatCurrency(maxBalance)}
                          </text>
                          <text x={6} y={yForBalance(midBalance) + 4} fontSize="11" fill="currentColor">
                            {formatCurrency(midBalance)}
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
                  {hoveredPoint !== null && (
                    <Box
                      sx={{
                        position: "absolute",
                        left: `${(hoveredPoint.x / chartWidth) * 100}%`,
                        top: `${(hoveredPoint.y / chartHeight) * 100}%`,
                        transform: "translate(-50%, -125%)",
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        bgcolor: "grey.900",
                        color: "common.white",
                        fontSize: 12,
                        lineHeight: 1.4,
                        pointerEvents: "none",
                        whiteSpace: "nowrap",
                        boxShadow: 2,
                      }}
                    >
                      <div>{`Year ${hoveredPoint.year.toFixed(1)}`}</div>
                      <div>{formatCurrency(hoveredPoint.balance)}</div>
                    </Box>
                  )}
                  <Typography variant="caption" sx={{ display: "block", mt: 0.75 }}>
                    X-axis: Years, Y-axis: Investment value. Hover points to inspect yearly values.
                  </Typography>
                </>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Enter years greater than 0 to see the value-by-year graph.
                </Typography>
              )}
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
