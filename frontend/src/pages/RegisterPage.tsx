import { useState } from 'react'
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { useNavigate, Link as RouterLink } from 'react-router-dom'
import api from '../api'

const RegisterPage = () => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    try {
      await api.post('/auth/register/', { username, email, password })
      setSuccess(true)
      setTimeout(() => navigate('/login'), 600)
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? 'Registration failed')
    }
  }

  return (
    <Box display="flex" justifyContent="center">
      <Paper sx={{ p: 4, width: 400 }}>
        <Typography variant="h5" mb={2}>
          Register
        </Typography>
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          <TextField label="Username" value={username} onChange={(e) => setUsername(e.target.value)} required fullWidth />
          <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" fullWidth />
          <TextField
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
            fullWidth
          />
          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">Account created. Redirecting to login…</Alert>}
          <Button type="submit" variant="contained">
            Create account
          </Button>
          <Button component={RouterLink} to="/login">
            Back to login
          </Button>
        </Stack>
      </Paper>
    </Box>
  )
}

export default RegisterPage
