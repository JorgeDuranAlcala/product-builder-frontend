import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, IconButton,
  TableSortLabel,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import { getBranches } from '../../api/endpoints';
import type { MasterBranch } from '../../types/models';
import StatusChip from '../../components/StatusChip';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';

export default function BranchListPage() {
  const [branches, setBranches] = useState<MasterBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const navigate = useNavigate();

  const fetchData = () => {
    setLoading(true);
    setError('');
    getBranches()
      .then((res) => setBranches(res.data))
      .catch((err) => setError(err.message || 'Error al cargar ramos maestros'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  const sorted = [...branches].sort((a, b) =>
    sortDir === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
  );

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorAlert message={error} onRetry={fetchData} />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Ramos Maestros</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<AutoAwesomeIcon />} onClick={() => navigate('/branches/wizard')}>
            Wizard
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/branches/new')}>
            Nuevo Ramo
          </Button>
        </Box>
      </Box>

      {sorted.length === 0 ? (
        <EmptyState message="No hay ramos maestros aún" actionLabel="Crear primer ramo" onAction={() => navigate('/branches/new')} />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell sortDirection={sortDir}>
                  <TableSortLabel
                    active
                    direction={sortDir}
                    onClick={() => setSortDir(sortDir === 'asc' ? 'desc' : 'asc')}
                  >
                    Nombre
                  </TableSortLabel>
                </TableCell>
                <TableCell>Código</TableCell>
                <TableCell>Alias 1</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Coberturas</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sorted.map((branch) => (
                <TableRow key={branch.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/branches/${branch.id}`)}>
                  <TableCell>{branch.id}</TableCell>
                  <TableCell>{branch.name}</TableCell>
                  <TableCell>{branch.code}</TableCell>
                  <TableCell>{branch.alias1 || '-'}</TableCell>
                  <TableCell><StatusChip status={branch.status} /></TableCell>
                  <TableCell>{branch.coverages?.length ?? 0}</TableCell>
                  <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                    <IconButton size="small" onClick={() => navigate(`/branches/${branch.id}`)}>
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton size="small" onClick={() => navigate(`/branches/${branch.id}/edit`)}>
                      <EditIcon />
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
