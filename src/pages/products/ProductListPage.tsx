import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, IconButton, Chip,
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import { getProducts } from '../../api/endpoints';
import type { Product } from '../../types/models';
import StatusChip from '../../components/StatusChip';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';

export default function ProductListPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchData = () => {
    setLoading(true);
    getProducts()
      .then((res) => setProducts(res.data))
      .catch((err) => setError(err.message || 'Error al cargar productos'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorAlert message={error} onRetry={fetchData} />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Productos / Planes Comerciales</Typography>
        <Button variant="contained" startIcon={<AutoAwesomeIcon />} onClick={() => navigate('/products/wizard')}>
          Wizard de Producto
        </Button>
      </Box>

      {products.length === 0 ? (
        <EmptyState message="No hay productos aún" actionLabel="Crear primer producto" onAction={() => navigate('/products/wizard')} />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Plan</TableCell>
                <TableCell>Sub-Plan</TableCell>
                <TableCell>Ramo Maestro</TableCell>
                <TableCell>Ramo Interno</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Coberturas</TableCell>
                <TableCell>Certificaciones</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((p) => {
                const qaRun = p.certificationRuns?.find((r) => r.environment === 'QA');
                const prodRun = p.certificationRuns?.find((r) => r.environment === 'PRODUCTION');
                return (
                  <TableRow key={p.id} hover>
                    <TableCell>{p.id}</TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{p.planName}</TableCell>
                    <TableCell>{p.subPlanName || '-'}</TableCell>
                    <TableCell>{p.masterBranch?.name || p.masterBranchId}</TableCell>
                    <TableCell>{p.internalBranch?.name || p.internalBranchId}</TableCell>
                    <TableCell><StatusChip status={p.status} /></TableCell>
                    <TableCell>{p.coverages?.length ?? 0}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        {qaRun && <Chip label={`QA: ${qaRun.status}`} size="small" color={qaRun.status === 'PASSED' ? 'success' : qaRun.status === 'FAILED' ? 'error' : 'warning'} variant="outlined" />}
                        {prodRun && <Chip label={`PROD: ${prodRun.status}`} size="small" color={prodRun.status === 'PASSED' ? 'success' : prodRun.status === 'FAILED' ? 'error' : 'warning'} variant="outlined" />}
                        {!qaRun && !prodRun && <Chip label="Sin certificar" size="small" variant="outlined" />}
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => navigate(`/products/${p.id}`)}>
                        <VisibilityIcon />
                      </IconButton>
                      <IconButton size="small" onClick={() => navigate(`/products/${p.id}/edit`)}>
                        <EditIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
