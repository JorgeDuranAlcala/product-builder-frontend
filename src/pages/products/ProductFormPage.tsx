import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, Paper, Grid, MenuItem, Alert,
  IconButton, FormControlLabel, Switch,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import {
  createProductWizard, getBranches, getInternalBranches, getInternalCoverages,
  getCurrencies, getCoverageMasters,
} from '../../api/endpoints';
import type {
  MasterBranch, InternalBranch, InternalCoverage, Currency, CoverageMaster,
} from '../../types/models';

interface Props {
  wizard?: boolean;
}

interface CoverageEntry {
  coverageMasterId: number;
  internalCoverageId: number;
  name: string;
  validFrom: string;
  validTo: string;
  minSumInsured: string;
  maxSumInsured: string;
  premium: string;
  tariffValidFrom: string;
  tariffValidTo: string;
}

export default function ProductFormPage({ wizard: _wizard }: Props) {
  const navigate = useNavigate();

  const [masterBranches, setMasterBranches] = useState<MasterBranch[]>([]);
  const [internalBranches, setInternalBranches] = useState<InternalBranch[]>([]);
  const [internalCoverages, setInternalCoverages] = useState<InternalCoverage[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [coverageMasters, setCoverageMasters] = useState<CoverageMaster[]>([]);

  const [masterBranchId, setMasterBranchId] = useState('');
  const [internalBranchId, setInternalBranchId] = useState('');
  const [planName, setPlanName] = useState('');
  const [subPlanName, setSubPlanName] = useState('');
  const [allowsQuickEmission, setAllowsQuickEmission] = useState(false);
  const [currencyId, setCurrencyId] = useState('');
  const [contractValidFrom, setContractValidFrom] = useState('');
  const [contractValidTo, setContractValidTo] = useState('');
  const [annualCloseMonth, setAnnualCloseMonth] = useState('12');
  const [premiumGuaranteeDays, setPremiumGuaranteeDays] = useState('30');
  const [renewalFrequency, setRenewalFrequency] = useState('ANUAL');
  const [renewalType, setRenewalType] = useState('NORMAL');
  const [emissionType, setEmissionType] = useState('PRORRATA');
  const [premiumDueFrequency, setPremiumDueFrequency] = useState('ANUAL');
  const [premiumDueType, setPremiumDueType] = useState('NORMAL');

  const [coverages, setCoverages] = useState<CoverageEntry[]>([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      getBranches(),
      getInternalBranches(),
      getInternalCoverages(),
      getCurrencies(),
      getCoverageMasters(),
    ]).then(([mb, ib, ic, cur, cm]) => {
      setMasterBranches(mb.data);
      setInternalBranches(ib.data);
      setInternalCoverages(ic.data);
      setCurrencies(cur.data);
      setCoverageMasters(cm.data);
    }).catch(() => {});
  }, []);

  const filteredInternalBranches = internalBranches.filter(
    (ib) => !masterBranchId || ib.masterBranchId === Number(masterBranchId)
  );

  const filteredCoverageMasters = coverageMasters.filter(
    (cm) =>
      (!masterBranchId || cm.masterBranchId === Number(masterBranchId)) &&
      (!internalBranchId || cm.internalBranchId === Number(internalBranchId))
  );

  /** Options for Cobertura Interna: by ramo interno + always include the one linked by reaseguro */
  const getInternalCoverageOptions = (cov: CoverageEntry): InternalCoverage[] => {
    const byBranch = internalCoverages.filter(
      (ic) => !internalBranchId || ic.internalBranchId === Number(internalBranchId)
    );

    const linkedCm = coverageMasters.find((cm) => cm.id === cov.coverageMasterId);
    const linked =
      linkedCm?.internalCoverage ??
      internalCoverages.find((ic) => ic.id === linkedCm?.internalCoverageId);

    if (!linked) return byBranch;

    if (byBranch.some((ic) => ic.id === linked.id)) return byBranch;

    // Build a minimal option if API nested object exists but wasn't in the list
    const linkedOption: InternalCoverage =
      'code' in linked && 'name' in linked
        ? (linked as InternalCoverage)
        : {
            id: linkedCm!.internalCoverageId,
            internalBranchId: linkedCm!.internalBranchId,
            masterCoverageId: linkedCm!.masterCoverageId,
            code: 0,
            name: `Cobertura #${linkedCm!.internalCoverageId}`,
            coverageGroup: null,
            sumInsuredRequiredAtLevel: false,
            treatmentType: 'EXTR_SUMA_PRIMA' as InternalCoverage['treatmentType'],
            appliesWhen: 'PRIMERA_PRIMA' as InternalCoverage['appliesWhen'],
            calculationForm: 'SOBPECER',
            sumForm: 'SOBPECER',
            createdAt: '',
            updatedAt: '',
          };

    return [linkedOption, ...byBranch];
  };

  const addCoverage = () => {
    setCoverages([...coverages, {
      coverageMasterId: 0,
      internalCoverageId: 0,
      name: '',
      validFrom: '',
      validTo: '',
      minSumInsured: '',
      maxSumInsured: '',
      premium: '',
      tariffValidFrom: '',
      tariffValidTo: '',
    }]);
  };

  const removeCoverage = (idx: number) => setCoverages(coverages.filter((_, i) => i !== idx));

  const updateCoverage = (idx: number, field: keyof CoverageEntry, value: any) => {
    const updated = [...coverages];
    (updated[idx] as any)[field] = value;
    setCoverages(updated);
  };

  const selectCoverageMaster = (idx: number, coverageMasterId: number) => {
    const cm = coverageMasters.find((c) => c.id === coverageMasterId);
    const linkedCoverage =
      cm?.internalCoverage ??
      internalCoverages.find((ic) => ic.id === cm?.internalCoverageId);

    const updated = [...coverages];
    updated[idx] = {
      ...updated[idx],
      coverageMasterId,
      internalCoverageId: cm?.internalCoverageId ?? 0,
      name:
        updated[idx].name ||
        cm?.masterCoverage?.name ||
        linkedCoverage?.name ||
        '',
    };
    setCoverages(updated);
  };

  const selectInternalCoverage = (idx: number, internalCoverageId: number) => {
    const ic = internalCoverages.find((c) => c.id === internalCoverageId);
    const updated = [...coverages];
    updated[idx] = {
      ...updated[idx],
      internalCoverageId,
      name: updated[idx].name || ic?.name || '',
    };
    setCoverages(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        masterBranchId: parseInt(masterBranchId),
        internalBranchId: parseInt(internalBranchId),
        planName,
        subPlanName: subPlanName || undefined,
        allowsQuickEmission,
        currencyId: parseInt(currencyId),
        contractValidity: { from: contractValidFrom, to: contractValidTo },
        annualCloseMonth: parseInt(annualCloseMonth),
        premiumGuaranteeDays: parseInt(premiumGuaranteeDays),
        renewalFrequency,
        renewalType,
        emissionType,
        premiumDueFrequency,
        premiumDueType,
        coverages: coverages.map((c) => ({
          coverageMasterId: c.coverageMasterId,
          internalCoverageId: c.internalCoverageId,
          name: c.name,
          validFrom: c.validFrom,
          validTo: c.validTo,
          tariff: c.minSumInsured ? {
            minSumInsured: parseFloat(c.minSumInsured),
            maxSumInsured: parseFloat(c.maxSumInsured),
            premium: parseFloat(c.premium),
            validFrom: c.tariffValidFrom,
            validTo: c.tariffValidTo,
          } : undefined,
        })),
      };

      await createProductWizard(payload);
      navigate('/products');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Error al guardar');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate('/products')}><ArrowBackIcon /></IconButton>
        <Typography variant="h5">Wizard de Producto</Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Datos Generales</Typography>
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Nombre del Plan" fullWidth required value={planName}
              onChange={(e) => setPlanName(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Sub-Plan" fullWidth value={subPlanName}
              onChange={(e) => setSubPlanName(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Ramo Maestro" select fullWidth required value={masterBranchId}
              onChange={(e) => { setMasterBranchId(e.target.value); setInternalBranchId(''); }}>
              {masterBranches.map((mb) => (
                <MenuItem key={mb.id} value={mb.id}>{mb.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Ramo Interno" select fullWidth required value={internalBranchId}
              onChange={(e) => setInternalBranchId(e.target.value)}>
              {filteredInternalBranches.map((ib) => (
                <MenuItem key={ib.id} value={ib.id}>{ib.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Moneda" select fullWidth required value={currencyId}
              onChange={(e) => setCurrencyId(e.target.value)}>
              {currencies.map((cur) => (
                <MenuItem key={cur.id} value={cur.id}>{cur.code}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <FormControlLabel
              control={<Switch checked={allowsQuickEmission} onChange={(e) => setAllowsQuickEmission(e.target.checked)} />}
              label="Permite Emisión Rápida"
              sx={{ mt: 2 }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Vig. Desde" type="date" fullWidth required
              slotProps={{ inputLabel: { shrink: true } }} value={contractValidFrom}
              onChange={(e) => setContractValidFrom(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Vig. Hasta" type="date" fullWidth required
              slotProps={{ inputLabel: { shrink: true } }} value={contractValidTo}
              onChange={(e) => setContractValidTo(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Mes Cierre Anual" type="number" fullWidth value={annualCloseMonth}
              onChange={(e) => setAnnualCloseMonth(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Días Garantía Prima" type="number" fullWidth value={premiumGuaranteeDays}
              onChange={(e) => setPremiumGuaranteeDays(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Frecuencia Renovación" select fullWidth value={renewalFrequency}
              onChange={(e) => setRenewalFrequency(e.target.value)}>
              <MenuItem value="ANUAL">ANUAL</MenuItem>
              <MenuItem value="SEMESTRAL">SEMESTRAL</MenuItem>
              <MenuItem value="MENSUAL">MENSUAL</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Tipo Renovación" select fullWidth value={renewalType}
              onChange={(e) => setRenewalType(e.target.value)}>
              <MenuItem value="NORMAL">NORMAL</MenuItem>
              <MenuItem value="AUTOMATICA">AUTOMATICA</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Tipo Emisión" select fullWidth value={emissionType}
              onChange={(e) => setEmissionType(e.target.value)}>
              <MenuItem value="PRORRATA">PRORRATA</MenuItem>
              <MenuItem value="COMPLETA">COMPLETA</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Frecuencia Pago Prima" select fullWidth value={premiumDueFrequency}
              onChange={(e) => setPremiumDueFrequency(e.target.value)}>
              <MenuItem value="ANUAL">ANUAL</MenuItem>
              <MenuItem value="SEMESTRAL">SEMESTRAL</MenuItem>
              <MenuItem value="MENSUAL">MENSUAL</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Tipo Pago Prima" select fullWidth value={premiumDueType}
              onChange={(e) => setPremiumDueType(e.target.value)}>
              <MenuItem value="NORMAL">NORMAL</MenuItem>
              <MenuItem value="ANTICIPADA">ANTICIPADA</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
          Coberturas del Producto
          <IconButton onClick={addCoverage} color="primary"><AddIcon /></IconButton>
        </Typography>

        {coverages.map((cov, idx) => (
          <Paper key={idx} variant="outlined" sx={{ p: 2, mb: 2, position: 'relative' }}>
            <IconButton size="small" sx={{ position: 'absolute', top: 8, right: 8 }}
              onClick={() => removeCoverage(idx)} color="error">
              <DeleteIcon />
            </IconButton>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField label="Nombre" fullWidth required value={cov.name}
                  onChange={(e) => updateCoverage(idx, 'name', e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Registro de Reaseguro"
                  select
                  fullWidth
                  required
                  value={cov.coverageMasterId || ''}
                  onChange={(e) => selectCoverageMaster(idx, Number(e.target.value))}
                >
                  {filteredCoverageMasters.length === 0 && (
                    <MenuItem disabled value="">
                      Sin registros de reaseguro
                    </MenuItem>
                  )}
                  {filteredCoverageMasters.map((cm) => (
                    <MenuItem key={cm.id} value={cm.id}>
                      {cm.masterCoverage?.name
                        || cm.internalCoverage?.name
                        || `Registro #${cm.id}`}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Cobertura Interna"
                  select
                  fullWidth
                  required
                  value={cov.internalCoverageId || ''}
                  onChange={(e) => selectInternalCoverage(idx, Number(e.target.value))}
                  helperText={
                    getInternalCoverageOptions(cov).length === 0
                      ? 'Crea coberturas internas para este ramo, o elige un registro de reaseguro homologado'
                      : undefined
                  }
                >
                  {getInternalCoverageOptions(cov).length === 0 && (
                    <MenuItem disabled value="">
                      Sin coberturas internas disponibles
                    </MenuItem>
                  )}
                  {getInternalCoverageOptions(cov).map((ic) => (
                    <MenuItem key={ic.id} value={ic.id}>
                      {ic.name}{ic.code ? ` (código ${ic.code})` : ''}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField label="Vig. Desde" type="date" fullWidth required
                  slotProps={{ inputLabel: { shrink: true } }} value={cov.validFrom}
                  onChange={(e) => updateCoverage(idx, 'validFrom', e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField label="Vig. Hasta" type="date" fullWidth required
                  slotProps={{ inputLabel: { shrink: true } }} value={cov.validTo}
                  onChange={(e) => updateCoverage(idx, 'validTo', e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 2 }}>
                <TextField label="Suma Mínima" type="number" fullWidth value={cov.minSumInsured}
                  onChange={(e) => updateCoverage(idx, 'minSumInsured', e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 2 }}>
                <TextField label="Suma Máxima" type="number" fullWidth value={cov.maxSumInsured}
                  onChange={(e) => updateCoverage(idx, 'maxSumInsured', e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 2 }}>
                <TextField label="Prima" type="number" fullWidth value={cov.premium}
                  onChange={(e) => updateCoverage(idx, 'premium', e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField label="Tarifa Vig. Desde" type="date" fullWidth
                  slotProps={{ inputLabel: { shrink: true } }} value={cov.tariffValidFrom}
                  onChange={(e) => updateCoverage(idx, 'tariffValidFrom', e.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField label="Tarifa Vig. Hasta" type="date" fullWidth
                  slotProps={{ inputLabel: { shrink: true } }} value={cov.tariffValidTo}
                  onChange={(e) => updateCoverage(idx, 'tariffValidTo', e.target.value)} />
              </Grid>
            </Grid>
          </Paper>
        ))}

        {coverages.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Sin coberturas. Agregá al menos una.
          </Typography>
        )}

        <Box sx={{ mt: 3, display: 'flex', gap: 1 }}>
          <Button type="submit" variant="contained" disabled={submitting || coverages.length === 0}>
            {submitting ? 'Guardando...' : 'Crear Producto'}
          </Button>
          <Button variant="outlined" onClick={() => navigate('/products')}>Cancelar</Button>
        </Box>
      </Paper>
    </Box>
  );
}
