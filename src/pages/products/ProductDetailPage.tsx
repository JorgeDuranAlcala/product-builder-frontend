import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Paper, Grid, Chip, Button, IconButton,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Alert, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Accordion, AccordionSummary, AccordionDetails,
  FormControlLabel, Switch,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ScienceIcon from '@mui/icons-material/Science';
import PeopleIcon from '@mui/icons-material/People';
import VerifiedIcon from '@mui/icons-material/Verified';
import {
  getProduct, getEmitPreview,
  assignProducers, certifyProduct, getProducers,
} from '../../api/endpoints';
import type { Product, EmitPreview, Producer } from '../../types/models';
import StatusChip from '../../components/StatusChip';
import { formatDate, formatDateRange } from '../../utils/formatDate';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorAlert from '../../components/ErrorAlert';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Dialogs
  const [emitPreview, setEmitPreview] = useState<EmitPreview | null>(null);
  const [emitDialogOpen, setEmitDialogOpen] = useState(false);
  const [emitLoading, setEmitLoading] = useState(false);

  const [producerDialogOpen, setProducerDialogOpen] = useState(false);
  const [producers, setProducers] = useState<Producer[]>([]);
  const [selectedProducerIds, setSelectedProducerIds] = useState<number[]>([]);
  const [assignToAll, setAssignToAll] = useState(false);

  const [certifyDialogOpen, setCertifyDialogOpen] = useState(false);
  const [certifyEnv, setCertifyEnv] = useState<'QA' | 'PRODUCTION'>('QA');
  const [certifyStatus, setCertifyStatus] = useState<'PASSED' | 'FAILED'>('PASSED');
  const [certifyNotes, setCertifyNotes] = useState('');

  const [actionError, setActionError] = useState('');
  const [actionSubmitting, setActionSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getProduct(Number(id))
      .then((pRes) => setProduct(pRes.data))
      .catch((err) => setError(err.message || 'Error al cargar producto'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleEmitPreview = async () => {
    if (!id) return;
    setEmitLoading(true);
    try {
      const res = await getEmitPreview(Number(id));
      setEmitPreview(res.data);
      setEmitDialogOpen(true);
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setEmitLoading(false);
    }
  };

  const handleOpenProducers = async () => {
    setActionError('');
    try {
      const res = await getProducers();
      setProducers(res.data);
      setSelectedProducerIds([]);
      setAssignToAll(false);
      setProducerDialogOpen(true);
    } catch (err: any) {
      setActionError(err.message);
    }
  };

  const handleAssignProducers = async () => {
    if (!id) return;
    setActionSubmitting(true);
    setActionError('');
    try {
      const updated = await assignProducers(Number(id), {
        producerIds: assignToAll ? undefined : selectedProducerIds,
        assignToAll,
      });
      setProduct(updated.data);
      setProducerDialogOpen(false);
    } catch (err: any) {
      setActionError(err.response?.data?.message || err.message);
    } finally {
      setActionSubmitting(false);
    }
  };

  const handleCertify = async () => {
    if (!id) return;
    setActionSubmitting(true);
    setActionError('');
    try {
      const updated = await certifyProduct(Number(id), {
        environment: certifyEnv,
        status: certifyStatus,
        notes: certifyNotes || undefined,
      });
      setProduct(updated.data);
      setCertifyDialogOpen(false);
      setCertifyNotes('');
    } catch (err: any) {
      setActionError(err.response?.data?.message || err.message);
    } finally {
      setActionSubmitting(false);
    }
  };

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorAlert message={error} onRetry={() => window.location.reload()} />;
  if (!product) return <ErrorAlert message="Producto no encontrado" />;

  const qaRun = product.certificationRuns?.find((r) => r.environment === 'QA');
  const prodRun = product.certificationRuns?.find((r) => r.environment === 'PRODUCTION');

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate('/products')}><ArrowBackIcon /></IconButton>
        <Typography variant="h5" sx={{ flex: 1 }}>{product.planName}</Typography>
        <StatusChip status={product.status} />
        <Button variant="outlined" startIcon={<ScienceIcon />} onClick={handleEmitPreview} disabled={emitLoading}>
          Validar Emisión
        </Button>
      </Box>

      {actionError && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setActionError('')}>{actionError}</Alert>}

      {/* Main Info */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Detalles del Producto</Typography>
        <Grid container spacing={2}>
          <Grid size={3}><Typography variant="caption" color="text.secondary">Plan</Typography><Typography>{product.planName}</Typography></Grid>
          <Grid size={3}><Typography variant="caption" color="text.secondary">Sub-Plan</Typography><Typography>{product.subPlanName || '-'}</Typography></Grid>
          <Grid size={3}><Typography variant="caption" color="text.secondary">Ramo Maestro</Typography><Typography>{product.masterBranch?.name || product.masterBranchId}</Typography></Grid>
          <Grid size={3}><Typography variant="caption" color="text.secondary">Ramo Interno</Typography><Typography>{product.internalBranch?.name || product.internalBranchId}</Typography></Grid>
          <Grid size={3}><Typography variant="caption" color="text.secondary">Moneda</Typography><Typography>{product.currency?.code || product.currencyId}</Typography></Grid>
          <Grid size={3}><Typography variant="caption" color="text.secondary">Vigencia</Typography><Typography>{formatDateRange(product.contractValidFrom, product.contractValidTo)}</Typography></Grid>
          <Grid size={3}><Typography variant="caption" color="text.secondary">Emisión Rápida</Typography><Typography>{product.allowsQuickEmission ? 'Sí' : 'No'}</Typography></Grid>
          <Grid size={3}><Typography variant="caption" color="text.secondary">Frecuencia Renovación</Typography><Typography>{product.renewalFrequency}</Typography></Grid>
        </Grid>
      </Paper>

      {/* Actions */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Acciones</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="contained" startIcon={<PeopleIcon />} onClick={handleOpenProducers}>
            Asignar Productores
          </Button>
          <Button variant="contained" color="success" startIcon={<VerifiedIcon />} onClick={() => setCertifyDialogOpen(true)}>
            Certificar
          </Button>
        </Box>
      </Paper>

      {/* Certifications */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Certificaciones</Typography>
        <Grid container spacing={2}>
          <Grid size={6}>
            <Typography variant="caption" color="text.secondary">QA</Typography>
            <Box>
              {qaRun ? (
                <>
                  <StatusChip status={qaRun.status} />
                  <Typography variant="body2" sx={{ mt: 1 }}>{qaRun.notes || 'Sin notas'}</Typography>
                  <Typography variant="caption" color="text.secondary">Certificado: {qaRun.certifiedAt ? formatDate(qaRun.certifiedAt) : 'Pendiente'}</Typography>
                </>
              ) : (
                <Typography variant="body2" color="text.secondary">Sin certificar</Typography>
              )}
            </Box>
          </Grid>
          <Grid size={6}>
            <Typography variant="caption" color="text.secondary">PRODUCTION</Typography>
            <Box>
              {prodRun ? (
                <>
                  <StatusChip status={prodRun.status} />
                  <Typography variant="body2" sx={{ mt: 1 }}>{prodRun.notes || 'Sin notas'}</Typography>
                  <Typography variant="caption" color="text.secondary">Certificado: {prodRun.certifiedAt ? formatDate(prodRun.certifiedAt) : 'Pendiente'}</Typography>
                </>
              ) : (
                <Typography variant="body2" color="text.secondary">Sin certificar</Typography>
              )}
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Coverages */}
      {product.coverages && product.coverages.length > 0 && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>Coberturas ({product.coverages.length})</Typography>
          {product.coverages.map((pc) => (
            <Accordion key={pc.id}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>{pc.name}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid size={4}><Typography variant="caption" color="text.secondary">Vigencia</Typography><Typography>{formatDateRange(pc.validFrom, pc.validTo)}</Typography></Grid>
                  <Grid size={4}><Typography variant="caption" color="text.secondary">Coverage Master ID</Typography><Typography>{pc.coverageMasterId}</Typography></Grid>
                  <Grid size={4}><Typography variant="caption" color="text.secondary">Internal Coverage ID</Typography><Typography>{pc.internalCoverageId}</Typography></Grid>
                </Grid>
                {pc.tariff && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>Tarifa</Typography>
                    <Grid container spacing={2}>
                      <Grid size={3}><Typography variant="caption" color="text.secondary">Suma Mínima</Typography><Typography>{pc.tariff.minSumInsured}</Typography></Grid>
                      <Grid size={3}><Typography variant="caption" color="text.secondary">Suma Máxima</Typography><Typography>{pc.tariff.maxSumInsured}</Typography></Grid>
                      <Grid size={3}><Typography variant="caption" color="text.secondary">Prima</Typography><Typography>{pc.tariff.premium}</Typography></Grid>
                      <Grid size={3}><Typography variant="caption" color="text.secondary">Vigencia</Typography><Typography>{formatDateRange(pc.tariff.validFrom, pc.tariff.validTo)}</Typography></Grid>
                    </Grid>
                  </Box>
                )}
              </AccordionDetails>
            </Accordion>
          ))}
        </Paper>
      )}

      {/* Producer Assignments */}
      {product.producerAssignments && product.producerAssignments.length > 0 && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>Productores Asignados ({product.producerAssignments.length})</Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Productor</TableCell>
                  <TableCell>Scope</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {product.producerAssignments.map((pa) => (
                  <TableRow key={pa.id}>
                    <TableCell>{pa.producer?.name || pa.producerId}</TableCell>
                    <TableCell><Chip label={pa.scope} size="small" /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Emit Preview Dialog */}
      <Dialog open={emitDialogOpen} onClose={() => setEmitDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Validación de Emisión</DialogTitle>
        <DialogContent>
          {emitPreview && (
            <Box>
              <Alert severity={emitPreview.emitible ? 'success' : 'error'} sx={{ mb: 2 }}>
                {emitPreview.emitible ? 'El producto es emisible' : 'El producto NO es emisible'}
              </Alert>
              {emitPreview.issues.length > 0 && (
                <>
                  <Typography variant="subtitle2" gutterBottom>Problemas detectados:</Typography>
                  <ul>
                    {emitPreview.issues.map((issue, i) => (
                      <li key={i}><Typography variant="body2">{issue}</Typography></li>
                    ))}
                  </ul>
                </>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEmitDialogOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* Assign Producers Dialog */}
      <Dialog open={producerDialogOpen} onClose={() => setProducerDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Asignar Productores</DialogTitle>
        <DialogContent>
          <FormControlLabel
            control={<Switch checked={assignToAll} onChange={(e) => setAssignToAll(e.target.checked)} />}
            label="Asignar a TODOS los productores"
            sx={{ mb: 2 }}
          />
          {!assignToAll && (
            <TextField
              select
              fullWidth
              label="Productores"
              slotProps={{ select: { multiple: true } }}
              value={selectedProducerIds}
              onChange={(e) => setSelectedProducerIds(e.target.value as unknown as number[])}
            >
              {producers.map((p) => (
                <MenuItem key={p.id} value={p.id}>{p.name} ({p.code})</MenuItem>
              ))}
            </TextField>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProducerDialogOpen(false)} color="inherit">Cancelar</Button>
          <Button onClick={handleAssignProducers} variant="contained" disabled={actionSubmitting}>
            {actionSubmitting ? 'Asignando...' : 'Asignar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Certify Dialog */}
      <Dialog open={certifyDialogOpen} onClose={() => setCertifyDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Certificar Producto</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={6}>
              <TextField select fullWidth label="Ambiente" value={certifyEnv}
                onChange={(e) => setCertifyEnv(e.target.value as 'QA' | 'PRODUCTION')}>
                <MenuItem value="QA">QA</MenuItem>
                <MenuItem value="PRODUCTION">PRODUCTION</MenuItem>
              </TextField>
            </Grid>
            <Grid size={6}>
              <TextField select fullWidth label="Resultado" value={certifyStatus}
                onChange={(e) => setCertifyStatus(e.target.value as 'PASSED' | 'FAILED')}>
                <MenuItem value="PASSED">APROBADO</MenuItem>
                <MenuItem value="FAILED">RECHAZADO</MenuItem>
              </TextField>
            </Grid>
            <Grid size={12}>
              <TextField fullWidth label="Notas" multiline rows={3} value={certifyNotes}
                onChange={(e) => setCertifyNotes(e.target.value)} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCertifyDialogOpen(false)} color="inherit">Cancelar</Button>
          <Button onClick={handleCertify} variant="contained" color="success" disabled={actionSubmitting}>
            {actionSubmitting ? 'Guardando...' : 'Certificar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
