import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Paper, Grid, Chip, IconButton, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Accordion, AccordionSummary, AccordionDetails,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { getBranch } from '../../api/endpoints';
import type { MasterBranch } from '../../types/models';
import StatusChip from '../../components/StatusChip';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorAlert from '../../components/ErrorAlert';
import { formatDateRange } from '../../utils/formatDate';

export default function BranchDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [branch, setBranch] = useState<MasterBranch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getBranch(Number(id))
      .then((res) => setBranch(res.data))
      .catch((err) => setError(err.message || 'Error al cargar ramo'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorAlert message={error} onRetry={() => window.location.reload()} />;
  if (!branch) return <ErrorAlert message="Ramo no encontrado" />;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate('/branches')}><ArrowBackIcon /></IconButton>
        <Typography variant="h5">{branch.name}</Typography>
        <StatusChip status={branch.status} />
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Detalles del Ramo</Typography>
        <Grid container spacing={2}>
          <Grid size={3}><Typography variant="caption" color="text.secondary">ID</Typography><Typography>{branch.id}</Typography></Grid>
          <Grid size={3}><Typography variant="caption" color="text.secondary">Código</Typography><Typography>{branch.code}</Typography></Grid>
          <Grid size={3}><Typography variant="caption" color="text.secondary">Alias 1</Typography><Typography>{branch.alias1 || '-'}</Typography></Grid>
          <Grid size={3}><Typography variant="caption" color="text.secondary">Alias 2</Typography><Typography>{branch.alias2 || '-'}</Typography></Grid>
        </Grid>
      </Paper>

      {branch.coverages && branch.coverages.length > 0 && (
        <Box>
          <Typography variant="h6" gutterBottom>
            Coberturas ({branch.coverages.length})
          </Typography>
          {branch.coverages.map((cov) => (
            <Accordion key={cov.id}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                  <Typography>{cov.name}</Typography>
                  <Chip label={`Código: ${cov.code}`} size="small" />
                  <StatusChip status={cov.status} />
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid size={3}><Typography variant="caption" color="text.secondary">Vigente</Typography><Typography>{formatDateRange(cov.validFrom, cov.validTo)}</Typography></Grid>
                </Grid>
                {cov.tariffs && cov.tariffs.length > 0 && (
                  <>
                    <Typography variant="subtitle2" gutterBottom>Tarifas</Typography>
                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Código</TableCell>
                            <TableCell>Nombre</TableCell>
                            <TableCell>Vigencia</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {cov.tariffs.map((tar) => (
                            <TableRow key={tar.id}>
                              <TableCell>{tar.code}</TableCell>
                              <TableCell>{tar.name}</TableCell>
                              <TableCell>{formatDateRange(tar.validFrom, tar.validTo)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </>
                )}
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      )}
    </Box>
  );
}
