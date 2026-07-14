import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { getCoverageMasters } from '../../api/endpoints';
import type { CoverageMaster } from '../../types/models';
import StatusChip from '../../components/StatusChip';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';

export default function CoverageMasterListPage() {
  const [items, setItems] = useState<CoverageMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchData = () => {
    setLoading(true);
    getCoverageMasters()
      .then((res) => setItems(res.data))
      .catch((err) => setError(err.message || 'Error al cargar registros de reaseguro'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorAlert message={error} onRetry={fetchData} />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Reaseguro / Homologación</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/coverage-master/new')}>
          Nuevo Registro
        </Button>
      </Box>

      {items.length === 0 ? (
        <EmptyState message="No hay registros de reaseguro" actionLabel="Crear primero" onAction={() => navigate('/coverage-master/new')} />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Ramo Maestro</TableCell>
                <TableCell>Cobertura Maestra</TableCell>
                <TableCell>Ramo Interno</TableCell>
                <TableCell>Cobertura Interna</TableCell>
                <TableCell>Moneda</TableCell>
                <TableCell>Obligatoria</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((cm) => (
                <TableRow key={cm.id} hover>
                  <TableCell>{cm.id}</TableCell>
                  <TableCell>{cm.masterBranch?.name || cm.masterBranchId}</TableCell>
                  <TableCell>{cm.masterCoverage?.name || cm.masterCoverageId}</TableCell>
                  <TableCell>{cm.internalBranch?.name || cm.internalBranchId}</TableCell>
                  <TableCell>{cm.internalCoverage?.name || cm.internalCoverageId}</TableCell>
                  <TableCell>{cm.currency?.code || cm.currencyId}</TableCell>
                  <TableCell>{cm.mandatory ? 'Sí' : 'No'}</TableCell>
                  <TableCell><StatusChip status={cm.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
