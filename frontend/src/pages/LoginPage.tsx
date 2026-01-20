import { useState } from 'react'
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom'
import api from '../api'
import { setTokens } from '../auth'

const LoginPage = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      const res = await api.post('/auth/token/', { username, password })
      setTokens(res.data.access, res.data.refresh)
      const redirectTo = (location.state as any)?.from?.pathname ?? '/pantry'
      navigate(redirectTo, { replace: true })
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? 'Login failed')
    }
  }

  return (
    <Box display="flex" justifyContent="center">
      <Paper sx={{ p: 4, width: 400 }}>
        <Typography variant="h5" mb={2}>
          Login
        </Typography>
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          <TextField label="Username" value={username} onChange={(e) => setUsername(e.target.value)} required fullWidth />
          <TextField
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
            fullWidth
          />
          {error && <Alert severity="error">{error}</Alert>}
          <Button type="submit" variant="contained">
            Sign in
          </Button>
          <Button component={RouterLink} to="/register">
            Need an account? Register
          </Button>
        </Stack>
      </Paper>
    </Box>
  )
}

export default LoginPage
