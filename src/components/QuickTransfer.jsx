import { useForm, Controller } from 'react-hook-form'
import {
  Card,
  Box,
  Typography,
  Avatar,
  IconButton,
  Stack,
  TextField,
  Button,
  InputAdornment,
} from '@mui/material'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import SendRoundedIcon from '@mui/icons-material/SendRounded'
import { contacts } from '../data/mockData'

export default function QuickTransfer() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { cardNumber: '0818 7183 0713 2514' },
  })

  const onSubmit = (data) => {
    // Would POST to an API via axios in a real app.
    console.log('Send money:', data)
  }

  return (
    <Card sx={{ p: 3 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Quick Transfer
      </Typography>

      <Stack direction="row" alignItems="center" spacing={-1} sx={{ mb: 2.5 }}>
        {contacts.map((c, i) => (
          <Avatar
            key={c.id}
            src={c.avatar}
            sx={{
              width: 40,
              height: 40,
              border: '2px solid #fff',
              ml: i === 0 ? 0 : -1,
            }}
          />
        ))}
        <IconButton
          sx={{
            ml: 1,
            width: 40,
            height: 40,
            border: '1px solid #EDEFF5',
            color: 'text.secondary',
          }}
        >
          <ChevronRightRoundedIcon />
        </IconButton>
      </Stack>

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 1 }}>
          Card Number
        </Typography>
        <Controller
          name="cardNumber"
          control={control}
          rules={{
            required: 'Card number is required',
            minLength: { value: 12, message: 'Enter a valid card number' },
          }}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              size="small"
              error={!!errors.cardNumber}
              helperText={errors.cardNumber?.message}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <Typography
                        sx={{ fontStyle: 'italic', fontWeight: 700, color: 'text.primary' }}
                      >
                        VISA
                      </Typography>
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />

        <Stack direction="row" spacing={1.5} sx={{ mt: 2.5 }}>
          <Button
            type="submit"
            variant="contained"
            fullWidth
            endIcon={<SendRoundedIcon />}
          >
            Send Money
          </Button>
          <Button
            variant="outlined"
            fullWidth
            sx={{
              color: 'text.secondary',
              borderColor: '#EDEFF5',
              bgcolor: '#fff',
              '&:hover': { borderColor: '#D9DCE6', bgcolor: '#fff' },
            }}
          >
            Save as Draft
          </Button>
        </Stack>
      </Box>
    </Card>
  )
}
