import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import DashboardPage from './pages/dashboard/DashboardPage';
import BranchListPage from './pages/branches/BranchListPage';
import BranchFormPage from './pages/branches/BranchFormPage';
import BranchDetailPage from './pages/branches/BranchDetailPage';
import InternalBranchListPage from './pages/branches/InternalBranchListPage';
import InternalBranchFormPage from './pages/branches/InternalBranchFormPage';
import InternalCoverageListPage from './pages/coverages/InternalCoverageListPage';
import InternalCoverageFormPage from './pages/coverages/InternalCoverageFormPage';
import InternalTariffListPage from './pages/coverages/InternalTariffListPage';
import CoverageMasterListPage from './pages/coverage-master/CoverageMasterListPage';
import CoverageMasterFormPage from './pages/coverage-master/CoverageMasterFormPage';
import ProductListPage from './pages/products/ProductListPage';
import ProductFormPage from './pages/products/ProductFormPage';
import ProductDetailPage from './pages/products/ProductDetailPage';
import ProducerListPage from './pages/producers/ProducerListPage';
import ProducerFormPage from './pages/producers/ProducerFormPage';
import CatalogListPage from './pages/catalogs/CatalogListPage';
import AuditListPage from './pages/audit/AuditListPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      // Master Branches
      { path: 'branches', element: <BranchListPage /> },
      { path: 'branches/new', element: <BranchFormPage /> },
      { path: 'branches/wizard', element: <BranchFormPage wizard /> },
      { path: 'branches/:id', element: <BranchDetailPage /> },
      { path: 'branches/:id/edit', element: <BranchFormPage /> },
      // Internal Branches
      { path: 'internal-branches', element: <InternalBranchListPage /> },
      { path: 'internal-branches/new', element: <InternalBranchFormPage /> },
      { path: 'internal-branches/:id/setup', element: <InternalBranchFormPage setup /> },
      // Internal Coverages
      { path: 'internal-coverages', element: <InternalCoverageListPage /> },
      { path: 'internal-coverages/new', element: <InternalCoverageFormPage /> },
      { path: 'internal-coverages/with-tariff', element: <InternalCoverageFormPage withTariff /> },
      // Internal Tariffs
      { path: 'internal-tariffs', element: <InternalTariffListPage /> },
      // Coverage Master (Reinsurance)
      { path: 'coverage-master', element: <CoverageMasterListPage /> },
      { path: 'coverage-master/new', element: <CoverageMasterFormPage /> },
      // Products
      { path: 'products', element: <ProductListPage /> },
      { path: 'products/wizard', element: <ProductFormPage wizard /> },
      { path: 'products/:id', element: <ProductDetailPage /> },
      { path: 'products/:id/edit', element: <ProductFormPage /> },
      // Producers
      { path: 'producers', element: <ProducerListPage /> },
      { path: 'producers/new', element: <ProducerFormPage /> },
      // Catalogs
      { path: 'catalogs', element: <CatalogListPage /> },
      // Audit
      { path: 'audit', element: <AuditListPage /> },
      // Fallback
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

export default router;
