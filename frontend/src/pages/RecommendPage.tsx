import { useState } from 'react'
import { Alert, Box, Button, Card, CardContent, Chip, Stack, TextField, Typography } from '@mui/material'
import { useMutation } from '@tanstack/react-query'
import api from '../api'

type RecipeResult = {
  id: number
  title: string
  ingredients: string[]
  instructions: string
  tags: string[]
  cook_time_minutes?: number | null
  score?: number
}

const RecommendPage = () => {
  const [input, setInput] = useState('')

  const recommendMutation = useMutation({
    mutationFn: async (payload: { ingredients?: string[] }) => {
      const res = await api.post('/recipes/recommend/', payload)
      return res.data.results as RecipeResult[]
    },
  })

  const handleSubmit = (usePantry = false) => {
    const ingredients = input
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
    recommendMutation.mutate(usePantry ? {} : { ingredients })
  }

  const results = recommendMutation.data ?? []

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h5" mb={1}>
          Recipe recommendations
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Enter ingredients (comma separated) or use your pantry to get ranked recipes.
        </Typography>
      </Box>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
        <TextField
          label="Ingredients"
          placeholder="tomato, pasta, garlic"
          fullWidth
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <Button variant="contained" onClick={() => handleSubmit(false)} disabled={recommendMutation.isPending}>
          Recommend
        </Button>
        <Button variant="outlined" onClick={() => handleSubmit(true)} disabled={recommendMutation.isPending}>
          Use pantry
        </Button>
      </Stack>
      {recommendMutation.isError && <Alert severity="error">Could not fetch recommendations</Alert>}

      <Stack spacing={2}>
        {results.map((recipe) => (
          <Card key={recipe.id}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6">{recipe.title}</Typography>
                {recipe.score !== undefined && <Chip label={`Score ${recipe.score}`} />}
              </Stack>
              <Typography variant="body2" color="text.secondary" mb={1}>
                {recipe.cook_time_minutes ? `${recipe.cook_time_minutes} mins` : '—'}
              </Typography>
              <Typography variant="subtitle2">Ingredients</Typography>
              <Typography variant="body2" mb={1}>
                {recipe.ingredients.join(', ')}
              </Typography>
              <Typography variant="subtitle2">Instructions</Typography>
              <Typography variant="body2">{recipe.instructions}</Typography>
              <Stack direction="row" spacing={1} mt={1}>
                {recipe.tags?.map((tag) => (
                  <Chip key={tag} label={tag} size="small" />
                ))}
              </Stack>
            </CardContent>
          </Card>
        ))}
        {recommendMutation.isSuccess && results.length === 0 && <Typography>No recipes found.</Typography>}
      </Stack>
    </Stack>
  )
}

export default RecommendPage
