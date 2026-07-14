import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, Paper, Grid, MenuItem, Alert,
  FormControlLabel, Switch, IconButton,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import {
  createCoverageMaster,
  getBranches, getInternalBranches, getInternalCoverages,
  getCurrencies, getReinsuranceContracts, getReinsuranceBranches,
} from '../../api/endpoints';
import type { MasterBranch, InternalBranch, InternalCoverage, Currency, ReinsuranceContract, ReinsuranceBranch } from '../../types/models';

export default function CoverageMasterFormPage() {
  const navigate = useNavigate();

  const [masterBranches, setMasterBranches] = useState<MasterBranch[]>([]);
  const [internalBranches, setInternalBranches] = useState<InternalBranch[]>([]);
  const [internalCoverages, setInternalCoverages] = useState<InternalCoverage[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [contracts, setContracts] = useState<ReinsuranceContract[]>([]);
  const [reinsBranches, setReinsBranches] = useState<ReinsuranceBranch[]>([]);

  // Form fields
  const [masterBranchId, setMasterBranchId] = useState('');
  const [masterCoverageId, setMasterCoverageId] = useState('');
  const [currencyId, setCurrencyId] = useState('');
  const [internalBranchId, setInternalBranchId] = useState('');
  const [internalCoverageId, setInternalCoverageId] = useState('');
  const [mandatory, setMandatory] = useState(false);
  const [reinsuranceContractId, setReinsuranceContractId] = useState('');
  const [reinsuranceBranchId, setReinsuranceBranchId] = useState('');
  const [reinsuranceSumRule, setReinsuranceSumRule] = useState('MAYOR_QUE');
  const [receiptSumRule, setReceiptSumRule] = useState('MAYOR_QUE');
  const [calculationRoutine, setCalculationRoutine] = useState(true);
  const [inputProc, setInputProc] = useState(false);
  const [outputProc, setOutputProc] = useState(false);
  const [pcndBranchCode, setPcndBranchCode] = useState('');
  const [pcndCoverageCode, setPcndCoverageCode] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      getBranches(),
      getInternalBranches(),
      getInternalCoverages(),
      getCurrencies(),
      getReinsuranceContracts(),
      getReinsuranceBranches(),
    ]).then(([mb, ib, ic, cur, rct, rb]) => {
      setMasterBranches(mb.data);
      setInternalBranches(ib.data);
      setInternalCoverages(ic.data);
      setCurrencies(cur.data);
      setContracts(rct.data);
      setReinsBranches(rb.data);
    }).catch(() => {});
  }, []);

  const selectedMasterBranch = masterBranches.find((mb) => mb.id === Number(masterBranchId));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await createCoverageMaster({
        masterBranchId: parseInt(masterBranchId),
        masterCoverageId: parseInt(masterCoverageId),
        currencyId: parseInt(currencyId),
        internalBranchId: parseInt(internalBranchId),
        internalCoverageId: parseInt(internalCoverageId),
        mandatory,
        reinsuranceContractId: reinsuranceContractId ? parseInt(reinsuranceContractId) : undefined,
        reinsuranceBranchId: reinsuranceBranchId ? parseInt(reinsuranceBranchId) : undefined,
        reinsuranceSumRule: reinsuranceSumRule as any,
        receiptSumRule: receiptSumRule as any,
        calculationRoutine,
        inputProc,
        outputProc,
        pcndBranchCode: pcndBranchCode || undefined,
        pcndCoverageCode: pcndCoverageCode || undefined,
      });
      navigate('/coverage-master');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Error al guardar');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate('/coverage-master')}><ArrowBackIcon /></IconButton>
        <Typography variant="h5">Nuevo Registro de Reaseguro</Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
        <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>Datos Principales</Typography>
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Ramo Maestro" select fullWidth required value={masterBranchId}
              onChange={(e) => { setMasterBranchId(e.target.value); setMasterCoverageId(''); }}>
              {masterBranches.map((mb) => (
                <MenuItem key={mb.id} value={mb.id}>{mb.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Cobertura Maestra" select fullWidth required value={masterCoverageId}
              onChange={(e) => setMasterCoverageId(e.target.value)}>
              {(selectedMasterBranch?.coverages || []).map((mc) => (
                <MenuItem key={mc.id} value={mc.id}>{mc.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Moneda" select fullWidth required value={currencyId}
              onChange={(e) => setCurrencyId(e.target.value)}>
              {currencies.map((cur) => (
                <MenuItem key={cur.id} value={cur.id}>{cur.code} - {cur.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Ramo Interno" select fullWidth required value={internalBranchId}
              onChange={(e) => setInternalBranchId(e.target.value)}>
              {internalBranches.map((ib) => (
                <MenuItem key={ib.id} value={ib.id}>{ib.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Cobertura Interna" select fullWidth required value={internalCoverageId}
              onChange={(e) => setInternalCoverageId(e.target.value)}>
              {internalCoverages.map((ic) => (
                <MenuItem key={ic.id} value={ic.id}>{ic.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <FormControlLabel
              control={<Switch checked={mandatory} onChange={(e) => setMandatory(e.target.checked)} />}
              label="Obligatoria"
              sx={{ mt: 2 }}
            />
          </Grid>
        </Grid>

        <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>Reaseguro</Typography>
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Contrato de Reaseguro" select fullWidth value={reinsuranceContractId}
              onChange={(e) => setReinsuranceContractId(e.target.value)}>
              <MenuItem value="">Ninguno</MenuItem>
              {contracts.map((c) => (
                <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Ramo de Reaseguro" select fullWidth value={reinsuranceBranchId}
              onChange={(e) => setReinsuranceBranchId(e.target.value)}>
              <MenuItem value="">Ninguno</MenuItem>
              {reinsBranches.map((rb) => (
                <MenuItem key={rb.id} value={rb.id}>{rb.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Reinsurance Sum Rule" select fullWidth value={reinsuranceSumRule}
              onChange={(e) => setReinsuranceSumRule(e.target.value)}>
              <MenuItem value="MAYOR_QUE">MAYOR_QUE</MenuItem>
              <MenuItem value="MENOR_QUE">MENOR_QUE</MenuItem>
              <MenuItem value="IGUAL">IGUAL</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Receipt Sum Rule" select fullWidth value={receiptSumRule}
              onChange={(e) => setReceiptSumRule(e.target.value)}>
              <MenuItem value="MAYOR_QUE">MAYOR_QUE</MenuItem>
              <MenuItem value="MENOR_QUE">MENOR_QUE</MenuItem>
              <MenuItem value="IGUAL">IGUAL</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="PCND Branch Code" fullWidth value={pcndBranchCode}
              onChange={(e) => setPcndBranchCode(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="PCND Coverage Code" fullWidth value={pcndCoverageCode}
              onChange={(e) => setPcndCoverageCode(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <FormControlLabel control={<Switch checked={calculationRoutine} onChange={(e) => setCalculationRoutine(e.target.checked)} />} label="Rutina Cálculo" />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <FormControlLabel control={<Switch checked={inputProc} onChange={(e) => setInputProc(e.target.checked)} />} label="Input Proc" />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <FormControlLabel control={<Switch checked={outputProc} onChange={(e) => setOutputProc(e.target.checked)} />} label="Output Proc" />
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Guardando...' : 'Crear Registro'}
          </Button>
          <Button variant="outlined" onClick={() => navigate('/coverage-master')}>Cancelar</Button>
        </Box>
      </Paper>
    </Box>
  );
}
