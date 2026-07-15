import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, CardActions, Button,
} from '@mui/material';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import LanIcon from '@mui/icons-material/Lan';
import InventoryIcon from '@mui/icons-material/Inventory';
import PeopleIcon from '@mui/icons-material/People';
import LoadingScreen from '../../components/LoadingScreen';
import { getBranches, getInternalBranches, getProducts, getProducers } from '../../api/endpoints';

interface StatCard {
  label: string;
  count: number;
  icon: React.ReactNode;
  color: string;
  link: string;
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<StatCard[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      getBranches(),
      getInternalBranches(),
      getProducts(),
      getProducers(),
    ])
      .then(([branches, internalBranches, products, producers]) => {
        setStats([
          { label: 'Ramos Maestros', count: branches.data.length, icon: <AccountTreeIcon />, color: '#1976d2', link: '/branches' },
          { label: 'Ramos Internos', count: internalBranches.data.length, icon: <LanIcon />, color: '#388e3c', link: '/internal-branches' },
          { label: 'Productos', count: products.data.length, icon: <InventoryIcon />, color: '#f57c00', link: '/products' },
          { label: 'Productores', count: producers.data.length, icon: <PeopleIcon />, color: '#7b1fa2', link: '/producers' },
        ]);
      })
      .catch(() => {
        setStats([
          { label: 'Ramos Maestros', count: 0, icon: <AccountTreeIcon />, color: '#1976d2', link: '/branches' },
          { label: 'Ramos Internos', count: 0, icon: <LanIcon />, color: '#388e3c', link: '/internal-branches' },
          { label: 'Productos', count: 0, icon: <InventoryIcon />, color: '#f57c00', link: '/products' },
          { label: 'Productores', count: 0, icon: <PeopleIcon />, color: '#7b1fa2', link: '/producers' },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen message="Cargando dashboard..." />;

  return (
    <Box>
      <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
        Panel Principal
      </Typography>

      <Grid container spacing={3}>
        {stats.map((stat) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={stat.label}>
            <Card
              sx={{
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': { transform: 'translateY(-2px)', boxShadow: 4 },
              }}
              onClick={() => navigate(stat.link)}
            >
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{
                  width: 56, height: 56, borderRadius: 2,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  bgcolor: stat.color, color: '#fff',
                }}>
                  {stat.icon}
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {stat.count}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Box>
              </CardContent>
              <CardActions>
                <Button size="small" onClick={() => navigate(stat.link)}>
                  Ver detalle
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Flujo SISIP - Pasos de Configuración</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Seguí el orden establecido para configurar un producto correctamente:
          </Typography>
          <Box component="ol" sx={{ pl: 2 }}>
            {[
              { step: 'Ramo Maestro', path: '/branches/wizard' },
              { step: 'Ramo Interno + Contadores/Máscaras', path: '/internal-branches/new' },
              { step: 'Cobertura Interna + Tarifa Interna', path: '/internal-coverages/with-tariff' },
              { step: 'Reaseguro (Coverage Master)', path: '/coverage-master/new' },
              { step: 'Producto (Wizard)', path: '/products/wizard' },
              { step: 'Asignar Productores', path: '/products' },
              /* { step: 'Certificar (QA → Production)', path: '/products' }, */
            ].map((item, i) => (
              <li key={i}>
                <Button size="small" onClick={() => navigate(item.path)} sx={{ textTransform: 'none' }}>
                  {item.step}
                </Button>
              </li>
            ))}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
