import { Box } from "@mui/material";
import Header from "../components/Header";
import SummaryCards from "../components/SummaryCards";
import FinanceChart from "../components/FinanceChart";
import ExpenseBreakdown from "../components/ExpenseBreakdown";
import TransactionsTable from "../components/TransactionsTable";

export default function Dashboard() {
  return (
    <Box>
      <Header title="Dashboard" />

      <SummaryCards />

      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          gridTemplateColumns: { xs: "1fr", md: "1.5fr 1fr" },
          mb: 3,
        }}
      >
        <FinanceChart />
        <ExpenseBreakdown />
      </Box>

      <TransactionsTable />
    </Box>
  );
}
