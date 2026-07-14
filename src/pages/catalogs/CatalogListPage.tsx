import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Tabs, Tab,
} from '@mui/material';
import { getCurrencies, getReinsuranceContracts, getReinsuranceBranches } from '../../api/endpoints';
import type { Currency, ReinsuranceContract, ReinsuranceBranch } from '../../types/models';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorAlert from '../../components/ErrorAlert';

interface TabPanelProps {
  children: React.ReactNode;
  value: number;
  index: number;
}

function TabPanel({ children, value, index }: TabPanelProps) {
  return value === index ? <Box sx={{ py: 3 }}>{children}</Box> : null;
}

export default function CatalogListPage() {
  const [tab, setTab] = useState(0);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [contracts, setContracts] = useState<ReinsuranceContract[]>([]);
  const [reinsBranches, setReinsBranches] = useState<ReinsuranceBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getCurrencies(),
      getReinsuranceContracts(),
      getReinsuranceBranches(),
    ])
      .then(([cur, rct, rb]) => {
        setCurrencies(cur.data);
        setContracts(rct.data);
        setReinsBranches(rb.data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorAlert message={error} />;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Catálogos</Typography>

      <Paper>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label={`Monedas (${currencies.length})`} />
          <Tab label={`Contratos Reaseguro (${contracts.length})`} />
          <Tab label={`Ramos Reaseguro (${reinsBranches.length})`} />
        </Tabs>

        <TabPanel value={tab} index={0}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Código</TableCell>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Símbolo</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {currencies.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{c.id}</TableCell>
                    <TableCell>{c.code}</TableCell>
                    <TableCell>{c.name}</TableCell>
                    <TableCell>{c.symbol}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tab} index={1}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Código</TableCell>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Descripción</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {contracts.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{c.id}</TableCell>
                    <TableCell>{c.code}</TableCell>
                    <TableCell>{c.name}</TableCell>
                    <TableCell>{c.description || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tab} index={2}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Código</TableCell>
                  <TableCell>Nombre</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reinsBranches.map((rb) => (
                  <TableRow key={rb.id}>
                    <TableCell>{rb.id}</TableCell>
                    <TableCell>{rb.code}</TableCell>
                    <TableCell>{rb.name}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </Paper>
    </Box>
  );
}
