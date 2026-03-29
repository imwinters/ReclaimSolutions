import { Card, CardContent, Button, Box, Typography } from "@mui/material";

export function PrintableTemplates() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Printable Templates
        </Typography>
        <Box sx={{ display: "grid", gap: 2 }}>
          <Typography variant="body1">
            Budget Planner Template
          </Typography>
          <Button variant="outlined">Download PDF</Button>

          <Typography variant="body1" sx={{ mt: 2 }}>
            Financial Goals Tracker
          </Typography>
          <Button variant="outlined">Download PDF</Button>

          <Typography variant="body1" sx={{ mt: 2 }}>
            Monthly Expense Sheet
          </Typography>
          <Button variant="outlined">Download PDF</Button>
        </Box>
      </CardContent>
    </Card>
  );
}
