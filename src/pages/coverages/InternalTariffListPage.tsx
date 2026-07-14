import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper,
} from '@mui/material';
import { getInternalTariffs } from '../../api/endpoints';
import type { InternalTariff } from '../../types/models';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';

export default function InternalTariffListPage() {
  const [tariffs, setTariffs] = useState<InternalTariff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = () => {
    setLoading(true);
    getInternalTariffs()
      .then((res) => setTariffs(res.data))
      .catch((err) => setError(err.message || 'Error al cargar tarifas'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorAlert message={error} onRetry={fetchData} />;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Tarifas Internas</Typography>

      {tariffs.length === 0 ? (
        <EmptyState message="No hay tarifas internas. Se crean junto con las coberturas." />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Nombre</TableCell>
                <TableCell>Código</TableCell>
                <TableCell>Cobertura Interna</TableCell>
                <TableCell>Grupo</TableCell>
                <TableCell>Treatment</TableCell>
                <TableCell>Applies</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tariffs.map((t) => (
                <TableRow key={t.id} hover>
                  <TableCell>{t.id}</TableCell>
                  <TableCell>{t.name}</TableCell>
                  <TableCell>{t.code}</TableCell>
                  <TableCell>{t.internalCoverageId}</TableCell>
                  <TableCell>{t.tariffGroup || '-'}</TableCell>
                  <TableCell>{t.treatmentType}</TableCell>
                  <TableCell>{t.appliesWhen}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
