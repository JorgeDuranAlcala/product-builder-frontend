import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { getInternalCoverages } from '../../api/endpoints';
import type { InternalCoverage } from '../../types/models';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';

export default function InternalCoverageListPage() {
  const [coverages, setCoverages] = useState<InternalCoverage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchData = () => {
    setLoading(true);
    getInternalCoverages()
      .then((res) => setCoverages(res.data))
      .catch((err) => setError(err.message || 'Error al cargar coberturas'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorAlert message={error} onRetry={fetchData} />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Coberturas Internas</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<AutoAwesomeIcon />} onClick={() => navigate('/internal-coverages/with-tariff')}>
            + Con Tarifa
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/internal-coverages/new')}>
            Nueva Cobertura
          </Button>
        </Box>
      </Box>

      {coverages.length === 0 ? (
        <EmptyState message="No hay coberturas internas" />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Nombre</TableCell>
                <TableCell>Código</TableCell>
                <TableCell>Ramo Interno</TableCell>
                <TableCell>Grupo</TableCell>
                <TableCell>Treatment</TableCell>
                <TableCell>Tarifas</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {coverages.map((c) => (
                <TableRow key={c.id} hover>
                  <TableCell>{c.id}</TableCell>
                  <TableCell>{c.name}</TableCell>
                  <TableCell>{c.code}</TableCell>
                  <TableCell>{c.internalBranchId}</TableCell>
                  <TableCell>{c.coverageGroup || '-'}</TableCell>
                  <TableCell>{c.treatmentType}</TableCell>
                  <TableCell>{c.tariffs?.length ?? 0}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
