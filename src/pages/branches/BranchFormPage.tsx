import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, Paper, Grid, IconButton, Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { createBranch, createBranchWizard } from '../../api/endpoints';

interface Props {
  wizard?: boolean;
}

interface TariffEntry {
  code: number;
  name: string;
  validFrom: string;
  validTo: string;
}

interface CoverageEntry {
  code: number;
  name: string;
  validFrom: string;
  validTo: string;
  tariffs: TariffEntry[];
}

export default function BranchFormPage({ wizard }: Props) {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [alias1, setAlias1] = useState('');
  const [coverages, setCoverages] = useState<CoverageEntry[]>([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const addCoverage = () => {
    setCoverages([...coverages, { code: coverages.length + 1, name: '', validFrom: '', validTo: '', tariffs: [] }]);
  };

  const removeCoverage = (idx: number) => {
    setCoverages(coverages.filter((_, i) => i !== idx));
  };

  const updateCoverage = (idx: number, field: keyof CoverageEntry, value: string | number) => {
    const updated = [...coverages];
    (updated[idx] as any)[field] = value;
    setCoverages(updated);
  };

  const addTariff = (covIdx: number) => {
    const updated = [...coverages];
    updated[covIdx].tariffs.push({ code: updated[covIdx].tariffs.length + 1, name: '', validFrom: '', validTo: '' });
    setCoverages(updated);
  };

  const removeTariff = (covIdx: number, tarIdx: number) => {
    const updated = [...coverages];
    updated[covIdx].tariffs = updated[covIdx].tariffs.filter((_, i) => i !== tarIdx);
    setCoverages(updated);
  };

  const updateTariff = (covIdx: number, tarIdx: number, field: keyof TariffEntry, value: string | number) => {
    const updated = [...coverages];
    (updated[covIdx].tariffs[tarIdx] as any)[field] = value;
    setCoverages(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (wizard) {
        const payload = {
          code: parseInt(code),
          name,
          alias1: alias1 || undefined,
          coverages: coverages.map((c) => ({
            code: c.code,
            name: c.name,
            validFrom: c.validFrom,
            validTo: c.validTo,
            tariffs: c.tariffs,
          })),
        };
        await createBranchWizard(payload);
      } else {
        await createBranch({
          code: parseInt(code),
          name,
          alias1: alias1 || undefined,
        });
      }
      navigate('/branches');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Error al guardar');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate('/branches')}><ArrowBackIcon /></IconButton>
        <Typography variant="h5">
          {wizard ? 'Wizard - Crear Ramo + Coberturas + Tarifas' : isEdit ? 'Editar Ramo Maestro' : 'Nuevo Ramo Maestro'}
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Código" type="number" fullWidth required value={code}
              onChange={(e) => setCode(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Nombre" fullWidth required value={name}
              onChange={(e) => setName(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Alias 1" fullWidth value={alias1}
              onChange={(e) => setAlias1(e.target.value)} />
          </Grid>
        </Grid>

        {wizard && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" gutterBottom>
              Coberturas
              <IconButton onClick={addCoverage} color="primary" sx={{ ml: 1 }}>
                <AddIcon />
              </IconButton>
            </Typography>

            {coverages.map((cov, cIdx) => (
              <Paper key={cIdx} variant="outlined" sx={{ p: 2, mb: 2, position: 'relative' }}>
                <IconButton
                  size="small"
                  onClick={() => removeCoverage(cIdx)}
                  sx={{ position: 'absolute', top: 8, right: 8 }}
                  color="error"
                >
                  <DeleteIcon />
                </IconButton>

                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <TextField label="Código" type="number" fullWidth required
                      value={cov.code}
                      onChange={(e) => updateCoverage(cIdx, 'code', parseInt(e.target.value))} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <TextField label="Nombre" fullWidth required value={cov.name}
                      onChange={(e) => updateCoverage(cIdx, 'name', e.target.value)} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <TextField label="Vigente desde" type="date" fullWidth required
                      slotProps={{ inputLabel: { shrink: true } }} value={cov.validFrom}
                      onChange={(e) => updateCoverage(cIdx, 'validFrom', e.target.value)} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <TextField label="Vigente hasta" type="date" fullWidth required
                      slotProps={{ inputLabel: { shrink: true } }} value={cov.validTo}
                      onChange={(e) => updateCoverage(cIdx, 'validTo', e.target.value)} />
                  </Grid>
                </Grid>

                <Typography variant="subtitle2" gutterBottom>
                  Tarifas
                  <IconButton size="small" onClick={() => addTariff(cIdx)} color="primary">
                    <AddIcon fontSize="small" />
                  </IconButton>
                </Typography>

                {cov.tariffs.map((tar, tIdx) => (
                  <Grid container spacing={2} key={tIdx} sx={{ mb: 1 }}>
                    <Grid size={2}>
                      <TextField label="Código" type="number" fullWidth required size="small"
                        value={tar.code}
                        onChange={(e) => updateTariff(cIdx, tIdx, 'code', parseInt(e.target.value))} />
                    </Grid>
                    <Grid size={3}>
                      <TextField label="Nombre" fullWidth required size="small" value={tar.name}
                        onChange={(e) => updateTariff(cIdx, tIdx, 'name', e.target.value)} />
                    </Grid>
                    <Grid size={3}>
                      <TextField label="Vig. desde" type="date" fullWidth required size="small"
                        slotProps={{ inputLabel: { shrink: true } }} value={tar.validFrom}
                        onChange={(e) => updateTariff(cIdx, tIdx, 'validFrom', e.target.value)} />
                    </Grid>
                    <Grid size={3}>
                      <TextField label="Vig. hasta" type="date" fullWidth required size="small"
                        slotProps={{ inputLabel: { shrink: true } }} value={tar.validTo}
                        onChange={(e) => updateTariff(cIdx, tIdx, 'validTo', e.target.value)} />
                    </Grid>
                     <Grid size={1} sx={{ display: 'flex', alignItems: 'center' }}>
                      <IconButton size="small" onClick={() => removeTariff(cIdx, tIdx)} color="error">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Grid>
                  </Grid>
                ))}

                {cov.tariffs.length === 0 && (
                  <Typography variant="caption" color="text.secondary">
                    Sin tarifas. Agregá al menos una.
                  </Typography>
                )}
              </Paper>
            ))}

            {coverages.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                No hay coberturas. Hacé clic en + para agregar una.
              </Typography>
            )}
          </Box>
        )}

        <Box sx={{ mt: 3, display: 'flex', gap: 1 }}>
          <Button type="submit" variant="contained" disabled={submitting || !name || !code}>
            {submitting ? 'Guardando...' : wizard ? 'Crear Ramo + Coberturas' : 'Crear Ramo'}
          </Button>
          <Button variant="outlined" onClick={() => navigate('/branches')}>Cancelar</Button>
        </Box>
      </Paper>
    </Box>
  );
}
