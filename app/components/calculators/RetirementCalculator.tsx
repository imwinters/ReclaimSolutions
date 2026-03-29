import { Card, CardContent, TextField, Button, Box, Typography } from "@mui/material";

export function RetirementCalculator() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Retirement Calculator
        </Typography>
        <Box sx={{ display: "grid", gap: 2, maxWidth: 400 }}>
          <TextField
            label="Current Age"
            type="number"
            variant="outlined"
          />
          <TextField
            label="Retirement Age"
            type="number"
            variant="outlined"
          />
          <TextField
            label="Current Savings"
            type="number"
            variant="outlined"
          />
          <TextField
            label="Annual Contribution"
            type="number"
            variant="outlined"
          />
          <Button variant="contained">Calculate</Button>
          <Typography variant="body2" sx={{ mt: 2 }}>
            Projection coming soon
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
