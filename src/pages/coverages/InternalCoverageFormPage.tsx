import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, Paper, Grid, MenuItem, Alert, IconButton,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { createInternalCoverage, createInternalCoverageWithTariff, getInternalBranches } from '../../api/endpoints';
import type { InternalBranch } from '../../types/models';

interface Props {
  withTariff?: boolean;
}

export default function InternalCoverageFormPage({ withTariff }: Props) {
  const navigate = useNavigate();
  const [internalBranches, setInternalBranches] = useState<InternalBranch[]>([]);

  // Coverage fields
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [internalBranchId, setInternalBranchId] = useState('');
  const [masterCoverageId, setMasterCoverageId] = useState('');
  const [coverageGroup, setCoverageGroup] = useState('');
  const [treatmentType, setTreatmentType] = useState('EXTR_SUMA_PRIMA');
  const [appliesWhen, setAppliesWhen] = useState('PRIMERA_PRIMA');
  const [calculationForm, setCalculationForm] = useState('');
  const [sumForm, setSumForm] = useState('');

  // Tariff fields (when withTariff)
  const [tariffCode, setTariffCode] = useState('');
  const [tariffName, setTariffName] = useState('');
  const [masterTariffId, setMasterTariffId] = useState('');
  const [tariffGroup, setTariffGroup] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getInternalBranches().then((res) => setInternalBranches(res.data)).catch(() => {});
  }, []);

  const selectedInternalBranch = internalBranches.find((ib) => ib.id === Number(internalBranchId));
  const branchCoverages = selectedInternalBranch?.masterBranch?.coverages || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (withTariff) {
        await createInternalCoverageWithTariff({
          coverage: {
            code: parseInt(code),
            internalBranchId: parseInt(internalBranchId),
            masterCoverageId: parseInt(masterCoverageId),
            name,
            coverageGroup: coverageGroup || undefined,
            treatmentType: treatmentType as any,
            appliesWhen: appliesWhen as any,
            calculationForm: calculationForm || undefined,
            sumForm: sumForm || undefined,
          },
          tariff: {
            code: parseInt(tariffCode),
            name: tariffName,
            masterTariffId: parseInt(masterTariffId),
            tariffGroup: tariffGroup || undefined,
            treatmentType: treatmentType as any,
            appliesWhen: appliesWhen as any,
            calculationForm: calculationForm || undefined,
            sumForm: sumForm || undefined,
          },
        });
      } else {
        await createInternalCoverage({
          code: parseInt(code),
          internalBranchId: parseInt(internalBranchId),
          masterCoverageId: parseInt(masterCoverageId),
          name,
          coverageGroup: coverageGroup || undefined,
          treatmentType: treatmentType as any,
          appliesWhen: appliesWhen as any,
          calculationForm: calculationForm || undefined,
          sumForm: sumForm || undefined,
        });
      }
      navigate('/internal-coverages');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Error al guardar');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate('/internal-coverages')}><ArrowBackIcon /></IconButton>
        <Typography variant="h5">
          {withTariff ? 'Nueva Cobertura + Tarifa Interna' : 'Nueva Cobertura Interna'}
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
        <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>Cobertura</Typography>
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Código" type="number" fullWidth required value={code}
              onChange={(e) => setCode(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Nombre" fullWidth required value={name}
              onChange={(e) => setName(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Ramo Interno" select fullWidth required value={internalBranchId}
              onChange={(e) => setInternalBranchId(e.target.value)}>
              {internalBranches.map((ib) => (
                <MenuItem key={ib.id} value={ib.id}>{ib.name} (ID: {ib.id})</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Cobertura Maestra" select fullWidth required value={masterCoverageId}
              onChange={(e) => setMasterCoverageId(e.target.value)}>
              {branchCoverages.map((mc) => (
                <MenuItem key={mc.id} value={mc.id}>{mc.name} (ID: {mc.id})</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Grupo" fullWidth value={coverageGroup}
              onChange={(e) => setCoverageGroup(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Treatment Type" select fullWidth value={treatmentType}
              onChange={(e) => setTreatmentType(e.target.value)}>
              <MenuItem value="EXTR_SUMA_PRIMA">EXTR_SUMA_PRIMA</MenuItem>
              <MenuItem value="PRIMA_SUMA">PRIMA_SUMA</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Applies When" select fullWidth value={appliesWhen}
              onChange={(e) => setAppliesWhen(e.target.value)}>
              <MenuItem value="PRIMERA_PRIMA">PRIMERA_PRIMA</MenuItem>
              <MenuItem value="RENOVACION">RENOVACION</MenuItem>
              <MenuItem value="AMBAS">AMBAS</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Calculation Form" fullWidth value={calculationForm}
              onChange={(e) => setCalculationForm(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Sum Form" fullWidth value={sumForm}
              onChange={(e) => setSumForm(e.target.value)} />
          </Grid>
        </Grid>

        {withTariff && (
          <>
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>Tarifa Interna</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField label="Código" type="number" fullWidth required value={tariffCode}
                  onChange={(e) => setTariffCode(e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField label="Nombre" fullWidth required value={tariffName}
                  onChange={(e) => setTariffName(e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField label="Master Tariff ID" type="number" fullWidth required value={masterTariffId}
                  onChange={(e) => setMasterTariffId(e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField label="Grupo" fullWidth value={tariffGroup}
                  onChange={(e) => setTariffGroup(e.target.value)} />
              </Grid>
            </Grid>
          </>
        )}

        <Box sx={{ mt: 3, display: 'flex', gap: 1 }}>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Guardando...' : withTariff ? 'Crear Cobertura + Tarifa' : 'Crear Cobertura'}
          </Button>
          <Button variant="outlined" onClick={() => navigate('/internal-coverages')}>Cancelar</Button>
        </Box>
      </Paper>
    </Box>
  );
}
