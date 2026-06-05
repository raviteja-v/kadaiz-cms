import { Box, Card, Typography } from '@mui/material'
import Header from '../components/Header'

export default function Placeholder({ title }) {
  return (
    <Box>
      <Header title={title} />
      <Card
        sx={{
          p: 6,
          textAlign: 'center',
          display: 'grid',
          placeItems: 'center',
          minHeight: 320,
        }}
      >
        <Typography variant="h5" sx={{ mb: 1 }}>
          {title}
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          This section is a placeholder. The {title} view would live here.
        </Typography>
      </Card>
    </Box>
  )
}
