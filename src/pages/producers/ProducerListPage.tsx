import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { getProducers } from '../../api/endpoints';
import type { Producer } from '../../types/models';
import StatusChip from '../../components/StatusChip';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';

export default function ProducerListPage() {
  const [producers, setProducers] = useState<Producer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchData = () => {
    setLoading(true);
    getProducers()
      .then((res) => setProducers(res.data))
      .catch((err) => setError(err.message || 'Error al cargar productores'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorAlert message={error} onRetry={fetchData} />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Productores</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/producers/new')}>
          Nuevo Productor
        </Button>
      </Box>

      {producers.length === 0 ? (
        <EmptyState message="No hay productores" actionLabel="Crear primero" onAction={() => navigate('/producers/new')} />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Código</TableCell>
                <TableCell>Nombre</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Código Legado</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {producers.map((p) => (
                <TableRow key={p.id} hover>
                  <TableCell>{p.id}</TableCell>
                  <TableCell>{p.code}</TableCell>
                  <TableCell sx={{ fontWeight: 500 }}>{p.name}</TableCell>
                  <TableCell>{p.type}</TableCell>
                  <TableCell>{p.legacyCode || '-'}</TableCell>
                  <TableCell><StatusChip status={p.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
