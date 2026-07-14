import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, Paper, Grid, MenuItem, Alert, IconButton,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { createProducer } from '../../api/endpoints';

export default function ProducerFormPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('PRODUCTOR');
  const [legacyCode, setLegacyCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await createProducer({
        code,
        name,
        type: type as any,
        legacyCode: legacyCode || undefined,
      });
      navigate('/producers');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Error al guardar');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate('/producers')}><ArrowBackIcon /></IconButton>
        <Typography variant="h5">Nuevo Productor</Typography>
      </Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Código" fullWidth required value={code}
              onChange={(e) => setCode(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Nombre" fullWidth required value={name}
              onChange={(e) => setName(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Tipo" select fullWidth value={type}
              onChange={(e) => setType(e.target.value)}>
              <MenuItem value="PRODUCTOR">PRODUCTOR</MenuItem>
              <MenuItem value="CORREDOR">CORREDOR</MenuItem>
              <MenuItem value="AGENTE">AGENTE</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Código Legado" fullWidth value={legacyCode}
              onChange={(e) => setLegacyCode(e.target.value)} />
          </Grid>
        </Grid>
        <Box sx={{ mt: 3, display: 'flex', gap: 1 }}>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Guardando...' : 'Crear Productor'}
          </Button>
          <Button variant="outlined" onClick={() => navigate('/producers')}>Cancelar</Button>
        </Box>
      </Paper>
    </Box>
  );
}
