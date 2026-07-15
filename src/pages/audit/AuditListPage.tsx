import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Grid, Button,
  Chip, IconButton, Collapse,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { getAuditLogs } from '../../api/endpoints';
import type { AuditLog } from '../../types/models';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';
import { formatDateTime } from '../../utils/formatDate';

const actionColors: Record<string, 'info' | 'success' | 'error' | 'warning' | 'default'> = {
  CREATE: 'success',
  UPDATE: 'info',
  DELETE: 'error',
  WIZARD_CREATE: 'success',
  ASSIGN_PRODUCER: 'warning',
  CERTIFY: 'info',
  EMIT_PREVIEW: 'default',
  STATUS_CHANGE: 'warning',
};

export default function AuditListPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filters
  const [filterUserId, setFilterUserId] = useState('');
  const [filterEntity, setFilterEntity] = useState('');
  const [filterAction, setFilterAction] = useState('');

  const fetchData = (p: number = page) => {
    setLoading(true);
    const params: Record<string, string | number> = { page: p, limit: 20 };
    if (filterUserId) params.userId = filterUserId;
    if (filterEntity) params.entityType = filterEntity;
    if (filterAction) params.action = filterAction;

    getAuditLogs(params)
      .then((res) => {
        setLogs(res.data.data);
        setTotal(res.data.meta.total);
        setPage(res.data.meta.page);
      })
      .catch((err) => setError(err.message || 'Error al cargar auditoría'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(1); }, []);

  const handleFilter = () => fetchData(1);

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorAlert message={error} onRetry={() => fetchData(page)} />;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Auditoría</Typography>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} sx={{ alignItems: 'flex-end' }}>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Usuario" fullWidth size="small" value={filterUserId}
              onChange={(e) => setFilterUserId(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Entidad" fullWidth size="small" value={filterEntity}
              onChange={(e) => setFilterEntity(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField label="Acción" fullWidth size="small" value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <Button variant="contained" onClick={handleFilter} fullWidth>Filtrar</Button>
          </Grid>
        </Grid>
      </Paper>

      {logs.length === 0 ? (
        <EmptyState message="No hay registros de auditoría" />
      ) : (
        <>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Fecha</TableCell>
                  <TableCell>Usuario</TableCell>
                  <TableCell>Acción</TableCell>
                  <TableCell>Entidad</TableCell>
                  <TableCell>ID Entidad</TableCell>
                  <TableCell>Resumen</TableCell>
                  <TableCell align="right">Detalle</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {logs.map((log) => (
                  <>
                    <TableRow key={log.id} hover>
                      <TableCell>{formatDateTime(log.createdAt)}</TableCell>
                      <TableCell>{log.userId}</TableCell>
                      <TableCell>
                        <Chip label={log.action} size="small" color={actionColors[log.action] || 'default'} variant="outlined" />
                      </TableCell>
                      <TableCell>{log.entityType}</TableCell>
                      <TableCell>{log.entityId}</TableCell>
                      <TableCell sx={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {log.summary}
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}>
                          {expandedId === log.id ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={7} sx={{ py: 0 }}>
                        <Collapse in={expandedId === log.id}>
                          <Box sx={{ p: 2, bgcolor: 'grey.50' }}>
                            <Typography variant="caption" sx={{ display: "block" }}><strong>Before:</strong> {JSON.stringify(log.before)}</Typography>
                            <Typography variant="caption" sx={{ display: "block" }}><strong>After:</strong> {JSON.stringify(log.after)}</Typography>
                            {log.metadata && (
                              <Typography variant="caption" sx={{ display: "block" }}><strong>Metadata:</strong> {JSON.stringify(log.metadata)}</Typography>
                            )}
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
            <Typography variant="body2" color="text.secondary">Total: {total} registros</Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button disabled={page <= 1} onClick={() => fetchData(page - 1)}>Anterior</Button>
              <Button disabled={page * 20 >= total} onClick={() => fetchData(page + 1)}>Siguiente</Button>
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
}
