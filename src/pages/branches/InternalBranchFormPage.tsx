import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, Paper, Grid, IconButton, Alert,
  MenuItem, FormControlLabel, Switch,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { createInternalBranch, setupInternalBranch, getBranches } from '../../api/endpoints';
import type { MasterBranch } from '../../types/models';

interface Props {
  setup?: boolean;
}

interface CounterEntry {
  concept: string;
  value: string;
}

interface SegmentEntry {
  position: number;
  token: string;
  useSeparator: boolean;
  separator: string;
}

interface MaskEntry {
  type: string;
  segments: SegmentEntry[];
}

export default function InternalBranchFormPage({ setup }: Props) {
  const { id } = useParams();
  const navigate = useNavigate();

  // Form fields
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [masterBranchId, setMasterBranchId] = useState('');
  const [group, setGroup] = useState('');
  const [imageHandling, setImageHandling] = useState(false);
  const [masterBranches, setMasterBranches] = useState<MasterBranch[]>([]);

  // Setup fields
  const [counters, setCounters] = useState<CounterEntry[]>([]);
  const [masks, setMasks] = useState<MaskEntry[]>([]);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getBranches().then((res) => setMasterBranches(res.data)).catch(() => {});
  }, []);

  const addCounter = () => setCounters([...counters, { concept: '', value: '' }]);
  const removeCounter = (idx: number) => setCounters(counters.filter((_, i) => i !== idx));
  const updateCounter = (idx: number, field: keyof CounterEntry, value: string) => {
    const updated = [...counters];
    updated[idx][field] = value;
    setCounters(updated);
  };

  const addMask = () => setMasks([...masks, { type: 'POLIZA', segments: [] }]);
  const removeMask = (idx: number) => setMasks(masks.filter((_, i) => i !== idx));
  const updateMask = (idx: number, field: keyof MaskEntry, value: string) => {
    const updated = [...masks];
    (updated[idx] as any)[field] = value;
    setMasks(updated);
  };

  const addSegment = (mIdx: number) => {
    const updated = [...masks];
    updated[mIdx].segments.push({ position: updated[mIdx].segments.length, token: '', useSeparator: false, separator: '' });
    setMasks(updated);
  };

  const removeSegment = (mIdx: number, sIdx: number) => {
    const updated = [...masks];
    updated[mIdx].segments = updated[mIdx].segments.filter((_, i) => i !== sIdx);
    setMasks(updated);
  };

  const updateSegment = (mIdx: number, sIdx: number, field: keyof SegmentEntry, value: any) => {
    const updated = [...masks];
    (updated[mIdx].segments[sIdx] as any)[field] = value;
    setMasks(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (setup && id) {
        await setupInternalBranch(Number(id), {
          counters,
          masks: masks.map((m) => ({
            type: m.type as any,
            segments: m.segments,
          })),
        });
        navigate('/internal-branches');
      } else {
        await createInternalBranch({
          code: parseInt(code),
          name,
          masterBranchId: parseInt(masterBranchId),
          group: group || undefined,
          imageHandling,
        });
        navigate('/internal-branches');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Error al guardar');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate('/internal-branches')}><ArrowBackIcon /></IconButton>
        <Typography variant="h5">
          {setup ? 'Configurar Ramo Interno (Contadores + Máscaras)' : 'Nuevo Ramo Interno'}
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
        {!setup ? (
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
              <TextField label="Ramo Maestro" fullWidth required select value={masterBranchId}
                onChange={(e) => setMasterBranchId(e.target.value)}>
                {masterBranches.map((mb) => (
                  <MenuItem key={mb.id} value={mb.id}>{mb.name} (ID: {mb.id})</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Grupo" fullWidth value={group}
                onChange={(e) => setGroup(e.target.value)} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <FormControlLabel
                control={<Switch checked={imageHandling} onChange={(e) => setImageHandling(e.target.checked)} />}
                label="Manejo de Imágenes"
              />
            </Grid>
          </Grid>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Configurando Ramo Interno ID: {id}
            </Typography>

            <Typography variant="h6" gutterBottom>
              Contadores
              <IconButton onClick={addCounter} color="primary"><AddIcon /></IconButton>
            </Typography>
            {counters.map((c, idx) => (
              <Grid container spacing={2} key={idx} sx={{ mb: 1 }}>
                <Grid size={5}>
                  <TextField label="Concepto" fullWidth size="small" value={c.concept}
                    onChange={(e) => updateCounter(idx, 'concept', e.target.value)}
                    placeholder="ej: POLIZA, RECIBO" />
                </Grid>
                <Grid size={5}>
                  <TextField label="Valor" fullWidth size="small" value={c.value}
                    onChange={(e) => updateCounter(idx, 'value', e.target.value)}
                    placeholder="ej: POLIZA, RECIBO" />
                </Grid>
                 <Grid size={2} sx={{ display: 'flex', alignItems: 'center' }}>
                  <IconButton onClick={() => removeCounter(idx)} color="error"><DeleteIcon /></IconButton>
                </Grid>
              </Grid>
            ))}

            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Máscaras de Documentos
              <IconButton onClick={addMask} color="primary"><AddIcon /></IconButton>
            </Typography>
            {masks.map((m, mIdx) => (
              <Paper key={mIdx} variant="outlined" sx={{ p: 2, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <TextField select label="Tipo" size="small" value={m.type}
                    onChange={(e) => updateMask(mIdx, 'type', e.target.value)}
                    sx={{ minWidth: 160 }}>
                    {['POLIZA', 'RECIBO', 'SINIESTRO', 'COTIZACION', 'OTRO'].map((t) => (
                      <MenuItem key={t} value={t}>{t}</MenuItem>
                    ))}
                  </TextField>
                  <IconButton onClick={() => removeMask(mIdx)} color="error"><DeleteIcon /></IconButton>
                </Box>

                <Typography variant="caption" gutterBottom sx={{ display: "block" }}>Segmentos</Typography>
                {m.segments.map((seg, sIdx) => (
                  <Grid container spacing={1} key={sIdx} sx={{ mb: 1 }}>
                    <Grid size={2}>
                      <TextField label="Posición" type="number" size="small" fullWidth value={seg.position}
                        onChange={(e) => updateSegment(mIdx, sIdx, 'position', parseInt(e.target.value))} />
                    </Grid>
                    <Grid size={3}>
                      <TextField label="Token" size="small" fullWidth value={seg.token}
                        onChange={(e) => updateSegment(mIdx, sIdx, 'token', e.target.value)} />
                    </Grid>
                    <Grid size={2}>
                      <FormControlLabel
                        control={<Switch size="small" checked={seg.useSeparator}
                          onChange={(e) => updateSegment(mIdx, sIdx, 'useSeparator', e.target.checked)} />}
                        label="Sep."
                      />
                    </Grid>
                    <Grid size={2}>
                      <TextField label="Separador" size="small" fullWidth value={seg.separator}
                        disabled={!seg.useSeparator}
                        onChange={(e) => updateSegment(mIdx, sIdx, 'separator', e.target.value)} />
                    </Grid>
                     <Grid size={1} sx={{ display: 'flex', alignItems: 'center' }}>
                      <IconButton size="small" onClick={() => removeSegment(mIdx, sIdx)} color="error"><DeleteIcon fontSize="small" /></IconButton>
                    </Grid>
                  </Grid>
                ))}
                <Button size="small" startIcon={<AddIcon />} onClick={() => addSegment(mIdx)}>
                  Agregar Segmento
                </Button>
              </Paper>
            ))}
          </>
        )}

        <Box sx={{ mt: 3, display: 'flex', gap: 1 }}>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Guardando...' : setup ? 'Guardar Configuración' : 'Crear Ramo Interno'}
          </Button>
          <Button variant="outlined" onClick={() => navigate('/internal-branches')}>Cancelar</Button>
        </Box>
      </Paper>
    </Box>
  );
}
