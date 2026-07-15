import apiClient from './client';
import type {
  MasterBranch, InternalBranch, InternalCoverage, InternalTariff,
  CoverageMaster, Product, Producer, Currency, ReinsuranceContract,
  ReinsuranceBranch, AuditLog, PaginatedResponse, EmitPreview,
  CreateMasterBranchDto, CreateMasterBranchWizardDto, CreateInternalBranchDto,
  SetupInternalBranchDto, CreateInternalCoverageWithTariffDto,
  CreateCoverageMasterDto, CreateProductWizardDto, AssignProducersDto,
  CertifyProductDto, CreateProducerDto, AuthResponse, AuthUser, UserRole,
} from '../types/models';

// Auth
export const login = (data: { email: string; password: string }) =>
  apiClient.post<AuthResponse>('/auth/login', data);
export const signup = (data: {
  email: string;
  password: string;
  fullName: string;
  role?: UserRole;
}) => apiClient.post<AuthResponse>('/auth/signup', data);
export const getMe = () => apiClient.get<AuthUser & { isActive: boolean; createdAt: string }>('/auth/me');

// Health
export const healthCheck = () => apiClient.get<{ status: string; timestamp: string }>('/health');

// Master Branches
export const getBranches = () => apiClient.get<MasterBranch[]>('/branches');
export const getBranch = (id: number) => apiClient.get<MasterBranch>(`/branches/${id}`);
export const createBranch = (data: CreateMasterBranchDto) => apiClient.post<MasterBranch>('/branches', data);
export const createBranchWizard = (data: CreateMasterBranchWizardDto) =>
  apiClient.post<{ branch: MasterBranch; coverages: MasterBranch['coverages'] }>('/branches/wizard', data);
export const updateBranch = (id: number, data: Partial<CreateMasterBranchDto>) =>
  apiClient.put<MasterBranch>(`/branches/${id}`, data);

// Internal Branches
export const getInternalBranches = () => apiClient.get<InternalBranch[]>('/internal-branches');
export const getInternalBranch = (id: number) => apiClient.get<InternalBranch>(`/internal-branches/${id}`);
export const createInternalBranch = (data: CreateInternalBranchDto) =>
  apiClient.post<InternalBranch>('/internal-branches', data);
export const setupInternalBranch = (id: number, data: SetupInternalBranchDto) =>
  apiClient.post<{ branch: InternalBranch; counters: unknown; masks: unknown }>(`/internal-branches/${id}/setup`, data);

// Internal Coverages
export const getInternalCoverages = () => apiClient.get<InternalCoverage[]>('/internal-coverages');
export const getInternalCoverage = (id: number) => apiClient.get<InternalCoverage>(`/internal-coverages/${id}`);
export const createInternalCoverage = (data: CreateInternalCoverageWithTariffDto['coverage']) =>
  apiClient.post<InternalCoverage>('/internal-coverages', data);
export const createInternalCoverageWithTariff = (data: CreateInternalCoverageWithTariffDto) =>
  apiClient.post<{ coverage: InternalCoverage; tariff: InternalTariff }>('/internal-coverages/with-tariff', data);

// Internal Tariffs
export const getInternalTariffs = () => apiClient.get<InternalTariff[]>('/internal-tariffs');
export const getInternalTariff = (id: number) => apiClient.get<InternalTariff>(`/internal-tariffs/${id}`);

// Coverage Master
export const getCoverageMasters = () => apiClient.get<CoverageMaster[]>('/coverage-master');
export const getCoverageMaster = (id: number) => apiClient.get<CoverageMaster>(`/coverage-master/${id}`);
export const createCoverageMaster = (data: CreateCoverageMasterDto) =>
  apiClient.post<CoverageMaster>('/coverage-master', data);

// Products
export const getProducts = () => apiClient.get<Product[]>('/products');
export const getProduct = (id: number) => apiClient.get<Product>(`/products/${id}`);
export const createProductWizard = (data: CreateProductWizardDto) =>
  apiClient.post<Product>('/products/wizard', data);
export const getProductFullConfig = (id: number) =>
  apiClient.get<{ product: Product; coverageMasters: CoverageMaster[] }>(`/products/${id}/full-config`);
export const updateProductFullConfig = (id: number, data: CreateProductWizardDto) =>
  apiClient.put<Product>(`/products/${id}/full-config`, data);
export const getEmitPreview = (id: number) =>
  apiClient.get<EmitPreview>(`/products/${id}/emit-preview`);
export const assignProducers = (id: number, data: AssignProducersDto) =>
  apiClient.post<Product>(`/products/${id}/assign-producers`, data);
export const certifyProduct = (id: number, data: CertifyProductDto) =>
  apiClient.post<Product>(`/products/${id}/certify`, data);

// Producers
export const getProducers = () => apiClient.get<Producer[]>('/producers');
export const getProducer = (id: number) => apiClient.get<Producer>(`/producers/${id}`);
export const createProducer = (data: CreateProducerDto) => apiClient.post<Producer>('/producers', data);

// Catalogs
export const getCurrencies = () => apiClient.get<Currency[]>('/catalogs/currencies');
export const getReinsuranceContracts = () => apiClient.get<ReinsuranceContract[]>('/catalogs/reinsurance-contracts');
export const getReinsuranceBranches = () => apiClient.get<ReinsuranceBranch[]>('/catalogs/reinsurance-branches');

// Audit
export const getAuditLogs = (params?: Record<string, string | number>) =>
  apiClient.get<PaginatedResponse<AuditLog>>('/audit', { params });
export const getAuditLog = (id: string) => apiClient.get<AuditLog>(`/audit/${id}`);
export const getAuditLogsByProduct = (productId: number) =>
  apiClient.get<AuditLog[]>(`/audit/products/${productId}`);
export const getAuditLogsByUser = (userId: string) =>
  apiClient.get<AuditLog[]>(`/audit/users/${userId}`);
