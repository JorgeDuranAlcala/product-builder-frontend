import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SettingsIcon from '@mui/icons-material/Settings';
import { getInternalBranches } from '../../api/endpoints';
import type { InternalBranch } from '../../types/models';
import StatusChip from '../../components/StatusChip';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';

export default function InternalBranchListPage() {
  const [branches, setBranches] = useState<InternalBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchData = () => {
    setLoading(true);
    getInternalBranches()
      .then((res) => setBranches(res.data))
      .catch((err) => setError(err.message || 'Error al cargar ramos internos'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorAlert message={error} onRetry={fetchData} />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Ramos Internos</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/internal-branches/new')}>
          Nuevo Ramo Interno
        </Button>
      </Box>

      {branches.length === 0 ? (
        <EmptyState message="No hay ramos internos" actionLabel="Crear primero" onAction={() => navigate('/internal-branches/new')} />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Nombre</TableCell>
                <TableCell>Código</TableCell>
                <TableCell>Ramo Maestro</TableCell>
                <TableCell>Grupo</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Counters</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {branches.map((b) => (
                <TableRow key={b.id} hover>
                  <TableCell>{b.id}</TableCell>
                  <TableCell>{b.name}</TableCell>
                  <TableCell>{b.code}</TableCell>
                  <TableCell>{b.masterBranch?.name || b.masterBranchId}</TableCell>
                  <TableCell>{b.group || '-'}</TableCell>
                  <TableCell><StatusChip status={b.status} /></TableCell>
                  <TableCell>{b.counters?.length ?? 0}</TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => navigate(`/internal-branches/${b.id}/setup`)}>
                      <SettingsIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
