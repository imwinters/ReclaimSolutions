import { Card, CardContent, TextField, Button, Box, Typography } from "@mui/material";

export function SavingsGoalCalculator() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Savings Goal Calculator
        </Typography>
        <Box sx={{ display: "grid", gap: 2, maxWidth: 400 }}>
          <TextField
            label="Savings Goal"
            type="number"
            variant="outlined"
          />
          <TextField
            label="Current Savings"
            type="number"
            variant="outlined"
          />
          <TextField
            label="Monthly Savings Amount"
            type="number"
            variant="outlined"
          />
          <TextField
            label="Interest Rate (%)"
            type="number"
            variant="outlined"
          />
          <Button variant="contained">Calculate</Button>
          <Typography variant="body2" sx={{ mt: 2 }}>
            Timeline coming soon
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
