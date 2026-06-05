import {
  Box,
  InputBase,
  Paper,
  IconButton,
  Avatar,
  Typography,
  Stack,
  Button,
  Divider,
  Tooltip,
} from '@mui/material'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

function getInitials(name) {
  if (!name) return 'U'
  return name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default function Header({ title = 'Dashboard', onBack }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        mb: 3,
        flexWrap: 'wrap',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.25}
        sx={{ mr: 'auto', minWidth: 0 }}
      >
        {onBack && (
          <Tooltip title="Back">
            <IconButton
              onClick={onBack}
              sx={{
                bgcolor: '#fff',
                border: '1px solid #EDEFF5',
                width: 38,
                height: 38,
              }}
            >
              <ArrowBackRoundedIcon />
            </IconButton>
          </Tooltip>
        )}
        <Typography variant="h4" sx={{ fontSize: { xs: 22, sm: 24 } }}>
          {title}
        </Typography>
      </Stack>

      <Paper
        elevation={0}
        sx={{
          display: { xs: 'none', sm: 'flex' },
          alignItems: 'center',
          gap: 1,
          px: 2,
          py: 0.5,
          width: { sm: 280, md: 380 },
          borderRadius: 999,
          border: '1px solid #EDEFF5',
          boxShadow: 'none',
        }}
      >
        <SearchRoundedIcon sx={{ color: 'text.secondary' }} />
        <InputBase
          placeholder="Search products, orders, customers…"
          sx={{ flex: 1, fontSize: 14 }}
        />
      </Paper>

      {/* Profile */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.25}
        sx={{
          bgcolor: '#fff',
          border: '1px solid #EDEFF5',
          borderRadius: 999,
          pl: 0.75,
          pr: 1.25,
          py: 0.5,
        }}
      >
        <Avatar
          sx={{
            width: 36,
            height: 36,
            flexShrink: 0,
            bgcolor: 'primary.main',
            color: '#fff',
            fontSize: 14,
            fontWeight: 700,
          }}
        >
          {getInitials(user?.username)}
        </Avatar>
        <Stack
          sx={{ display: { xs: 'none', sm: 'flex' }, minWidth: 0 }}
          justifyContent="center"
        >
          <Typography
            noWrap
            sx={{ fontSize: 14, fontWeight: 600, textTransform: 'capitalize', lineHeight: 1.25 }}
          >
            {user?.username || 'Account'}
          </Typography>
          {user?.roles?.[0] && (
            <Typography
              noWrap
              sx={{ fontSize: 12, color: 'text.secondary', textTransform: 'capitalize', lineHeight: 1.25 }}
            >
              {user.roles[0]}
            </Typography>
          )}
        </Stack>
        <Divider
          orientation="vertical"
          sx={{ height: 24, alignSelf: 'center', borderColor: '#EDEFF5' }}
        />
        <Button
          onClick={handleLogout}
          startIcon={<LogoutRoundedIcon />}
          sx={{
            color: 'text.secondary',
            fontSize: 13,
            fontWeight: 600,
            py: 0.5,
            px: 1,
            minWidth: 0,
            lineHeight: 1.5,
            flexShrink: 0,
            '& .MuiButton-startIcon': { mr: 0.5 },
            '& .MuiButton-startIcon > *': { fontSize: 18 },
            '&:hover': { color: 'error.main', bgcolor: 'transparent' },
          }}
        >
          Log out
        </Button>
      </Stack>
    </Box>
  )
}
