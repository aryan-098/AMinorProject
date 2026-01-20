import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { useMutation, useQuery } from '@tanstack/react-query'
import api from '../api'

type PantryItem = {
  id: number
  name: string
  quantity: number
  unit: string
  expiry_date?: string | null
  low_stock_threshold: number
  is_low_stock: boolean
}

const PantryPage = () => {
  const [form, setForm] = useState({
    name: '',
    quantity: 0,
    unit: '',
    expiry_date: '',
    low_stock_threshold: 0,
  })

  const { data, isLoading, error, refetch } = useQuery<PantryItem[]>({
    queryKey: ['pantry'],
    queryFn: async () => {
      const res = await api.get('/pantry/items/')
      return res.data
    },
  })

  const addMutation = useMutation({
    mutationFn: async () => {
      await api.post('/pantry/items/', { ...form, expiry_date: form.expiry_date || null })
    },
    onSuccess: () => {
      setForm({ name: '', quantity: 0, unit: '', expiry_date: '', low_stock_threshold: 0 })
      refetch()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/pantry/items/${id}/`)
    },
    onSuccess: () => refetch(),
  })

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h5" mb={1}>
          Pantry
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Track items with quantities, units, expiry dates, and low-stock thresholds.
        </Typography>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" mb={2}>
          Add / Update Item
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} component="form" onSubmit={(e) => e.preventDefault()}>
          <TextField
            label="Name"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            required
            sx={{ minWidth: 160 }}
          />
          <TextField
            label="Quantity"
            type="number"
            value={form.quantity}
            onChange={(e) => handleChange('quantity', e.target.value)}
            sx={{ width: 120 }}
          />
          <TextField label="Unit" value={form.unit} onChange={(e) => handleChange('unit', e.target.value)} sx={{ width: 120 }} />
          <TextField
            label="Expiry date"
            type="date"
            value={form.expiry_date}
            onChange={(e) => handleChange('expiry_date', e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="Low stock threshold"
            type="number"
            value={form.low_stock_threshold}
            onChange={(e) => handleChange('low_stock_threshold', e.target.value)}
            sx={{ width: 160 }}
          />
          <Button variant="contained" onClick={() => addMutation.mutate()} disabled={addMutation.isPending}>
            Save
          </Button>
        </Stack>
        {addMutation.isError && <Alert severity="error">Could not save item</Alert>}
      </Paper>

      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Quantity</TableCell>
              <TableCell>Unit</TableCell>
              <TableCell>Expiry</TableCell>
              <TableCell>Low stock</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={6}>Loading…</TableCell>
              </TableRow>
            )}
            {error && (
              <TableRow>
                <TableCell colSpan={6}>
                  <Alert severity="error">Failed to load pantry</Alert>
                </TableCell>
              </TableRow>
            )}
            {data?.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.name}</TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell>{item.unit}</TableCell>
                <TableCell>{item.expiry_date ?? '—'}</TableCell>
                <TableCell>{item.is_low_stock ? <Chip label="Low" color="warning" size="small" /> : 'OK'}</TableCell>
                <TableCell align="right">
                  <Button color="error" onClick={() => deleteMutation.mutate(item.id)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {data && data.length === 0 && !isLoading && (
              <TableRow>
                <TableCell colSpan={6}>No items yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  )
}

export default PantryPage
