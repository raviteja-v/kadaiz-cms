import { Card, Box, Typography, Chip, Avatar, Stack } from '@mui/material'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'
import { DataGrid } from '@mui/x-data-grid'
import { transactions } from '../data/mockData'

const statusStyles = {
  Completed: { color: '#16A34A', bg: 'rgba(34,197,94,0.12)' },
  Pending: { color: '#D97706', bg: 'rgba(245,158,11,0.14)' },
  Failed: { color: '#DC2626', bg: 'rgba(239,68,68,0.12)' },
}

function StatusChip({ value }) {
  const s = statusStyles[value] || statusStyles.Pending
  return (
    <Chip
      label={value}
      size="small"
      sx={{
        color: s.color,
        bgcolor: s.bg,
        fontWeight: 600,
        fontSize: 12.5,
        borderRadius: 2,
        px: 0.5,
      }}
    />
  )
}

const columns = [
  {
    field: 'customer',
    headerName: 'Customer',
    flex: 1.6,
    minWidth: 200,
    sortable: false,
    renderCell: (params) => (
      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ height: '100%' }}>
        <Avatar src={params.row.avatar} sx={{ width: 34, height: 34 }} />
        <Typography sx={{ fontSize: 14, fontWeight: 500 }}>
          {params.value}
        </Typography>
      </Stack>
    ),
  },
  {
    field: 'merchant',
    headerName: 'Merchant',
    flex: 1,
    minWidth: 120,
  },
  {
    field: 'date',
    headerName: 'Date',
    flex: 1,
    minWidth: 110,
  },
  {
    field: 'time',
    headerName: 'Time',
    flex: 1,
    minWidth: 130,
  },
  {
    field: 'amount',
    headerName: 'Amount',
    flex: 0.8,
    minWidth: 100,
    valueFormatter: (value) => `$${Number(value).toFixed(2)}`,
  },
  {
    field: 'status',
    headerName: 'Status',
    flex: 1,
    minWidth: 130,
    sortable: false,
    renderCell: (params) => <StatusChip value={params.value} />,
  },
]

export default function TransactionsTable() {
  return (
    <Card sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ mr: 'auto' }}>
          Transactions
        </Typography>
        <Chip
          label="Recent"
          size="small"
          deleteIcon={<KeyboardArrowDownRoundedIcon />}
          onDelete={() => {}}
          variant="outlined"
          sx={{ borderColor: '#EDEFF5', color: 'text.secondary' }}
        />
      </Box>

      <DataGrid
        rows={transactions}
        columns={columns}
        rowHeight={64}
        columnHeaderHeight={48}
        disableRowSelectionOnClick
        disableColumnMenu
        hideFooterSelectedRowCount
        initialState={{
          pagination: { paginationModel: { pageSize: 5 } },
        }}
        pageSizeOptions={[5, 10]}
        sx={{
          border: 'none',
          '& .MuiDataGrid-columnHeaders': {
            bgcolor: 'transparent',
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            color: 'text.secondary',
            fontWeight: 600,
            fontSize: 13,
          },
          '& .MuiDataGrid-cell': {
            border: 'none',
            fontSize: 14,
          },
          '& .MuiDataGrid-columnSeparator': { display: 'none' },
          '& .MuiDataGrid-row': {
            borderBottom: '1px solid #F2F4F8',
          },
          '& .MuiDataGrid-footerContainer': { border: 'none' },
          '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': {
            outline: 'none',
          },
          '& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': {
            outline: 'none',
          },
        }}
      />
    </Card>
  )
}
