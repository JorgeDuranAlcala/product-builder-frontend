import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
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
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'branches', element: <BranchListPage /> },
      { path: 'branches/new', element: <BranchFormPage /> },
      { path: 'branches/wizard', element: <BranchFormPage wizard /> },
      { path: 'branches/:id', element: <BranchDetailPage /> },
      { path: 'branches/:id/edit', element: <BranchFormPage /> },
      { path: 'internal-branches', element: <InternalBranchListPage /> },
      { path: 'internal-branches/new', element: <InternalBranchFormPage /> },
      { path: 'internal-branches/:id/setup', element: <InternalBranchFormPage setup /> },
      { path: 'internal-coverages', element: <InternalCoverageListPage /> },
      { path: 'internal-coverages/new', element: <InternalCoverageFormPage /> },
      { path: 'internal-coverages/with-tariff', element: <InternalCoverageFormPage withTariff /> },
      { path: 'internal-tariffs', element: <InternalTariffListPage /> },
      { path: 'coverage-master', element: <CoverageMasterListPage /> },
      { path: 'coverage-master/new', element: <CoverageMasterFormPage /> },
      { path: 'products', element: <ProductListPage /> },
      { path: 'products/wizard', element: <ProductFormPage wizard /> },
      { path: 'products/:id', element: <ProductDetailPage /> },
      { path: 'products/:id/edit', element: <ProductFormPage /> },
      { path: 'producers', element: <ProducerListPage /> },
      { path: 'producers/new', element: <ProducerFormPage /> },
      { path: 'catalogs', element: <CatalogListPage /> },
      { path: 'audit', element: <AuditListPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

export default router;
