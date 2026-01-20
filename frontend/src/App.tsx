import { AppBar, Box, Button, Container, CssBaseline, Toolbar, Typography } from '@mui/material'
import { Link as RouterLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { clearTokens, getAccessToken } from './auth'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import PantryPage from './pages/PantryPage'
import RecommendPage from './pages/RecommendPage'

const RequireAuth = ({ children }: { children: JSX.Element }) => {
  const location = useLocation()
  const token = getAccessToken()
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return children
}

function App() {
  const navigate = useNavigate()
  const authed = Boolean(getAccessToken())

  const handleLogout = () => {
    clearTokens()
    navigate('/login')
  }

  return (
    <>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Pantry Manager
          </Typography>
          {authed ? (
            <>
              <Button color="inherit" component={RouterLink} to="/pantry">
                Pantry
              </Button>
              <Button color="inherit" component={RouterLink} to="/recommend">
                Recipes
              </Button>
              <Button color="inherit" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button color="inherit" component={RouterLink} to="/login">
                Login
              </Button>
              <Button color="inherit" component={RouterLink} to="/register">
                Register
              </Button>
            </>
          )}
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg">
        <Box mt={4}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/pantry"
              element={
                <RequireAuth>
                  <PantryPage />
                </RequireAuth>
              }
            />
            <Route
              path="/recommend"
              element={
                <RequireAuth>
                  <RecommendPage />
                </RequireAuth>
              }
            />
            <Route path="*" element={<Navigate to={authed ? '/pantry' : '/login'} replace />} />
          </Routes>
        </Box>
      </Container>
    </>
  )
}

export default App
