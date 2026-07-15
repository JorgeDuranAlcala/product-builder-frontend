// Enums
export type RecordStatus = 'VIGENTE' | 'INACTIVO';
export type TreatmentType = 'EXTR_SUMA_PRIMA' | 'PRIMA_SUMA';
export type AppliesWhen = 'PRIMERA_PRIMA' | 'RENOVACION' | 'AMBAS';
export type SumRule = 'MAYOR_QUE' | 'MENOR_QUE' | 'IGUAL';
export type ProducerType = 'PRODUCTOR' | 'CORREDOR' | 'AGENTE';
export type AssignmentScope = 'TODOS' | 'ESPECIFICO';
export type CertificationEnvironment = 'QA' | 'PRODUCTION';
export type CertificationStatus = 'PENDING' | 'PASSED' | 'FAILED';
export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'WIZARD_CREATE' | 'ASSIGN_PRODUCER' | 'CERTIFY' | 'EMIT_PREVIEW' | 'STATUS_CHANGE';
export type DocumentMaskType = 'POLIZA' | 'RECIBO' | 'SINIESTRO' | 'COTIZACION' | 'OTRO';
export type UserRole = 'ADMIN' | 'PRODUCT_MANAGER' | 'VIEWER' | 'AUDITOR';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

// MasterBranch
export interface MasterBranch {
  id: number;
  code: number;
  name: string;
  alias1: string | null;
  alias2: string | null;
  status: RecordStatus;
  createdAt: string;
  updatedAt: string;
  coverages?: MasterCoverage[];
}

export interface MasterCoverage {
  id: number;
  masterBranchId: number;
  code: number;
  name: string;
  validFrom: string;
  validTo: string;
  status: RecordStatus;
  createdAt: string;
  updatedAt: string;
  tariffs?: MasterTariff[];
}

export interface MasterTariff {
  id: number;
  masterCoverageId: number;
  code: number;
  name: string;
  validFrom: string;
  validTo: string;
  createdAt: string;
  updatedAt: string;
}

// InternalBranch
export interface InternalBranch {
  id: number;
  masterBranchId: number;
  code: number;
  name: string;
  group: string | null;
  imageHandling: boolean;
  status: RecordStatus;
  createdAt: string;
  updatedAt: string;
  masterBranch?: MasterBranch;
  counters?: DocumentCounter[];
  masks?: DocumentMask[];
}

export interface DocumentCounter {
  id: number;
  internalBranchId: number;
  concept: string;
  value: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentMask {
  id: number;
  internalBranchId: number;
  type: DocumentMaskType;
  createdAt: string;
  updatedAt: string;
  segments?: DocumentMaskSegment[];
}

export interface DocumentMaskSegment {
  id: number;
  maskId: number;
  position: number;
  token: string;
  useSeparator: boolean;
  separator: string | null;
}

// InternalCoverage
export interface InternalCoverage {
  id: number;
  internalBranchId: number;
  masterCoverageId: number;
  code: number;
  name: string;
  coverageGroup: string | null;
  sumInsuredRequiredAtLevel: boolean;
  treatmentType: TreatmentType;
  appliesWhen: AppliesWhen;
  calculationForm: string;
  sumForm: string;
  createdAt: string;
  updatedAt: string;
  tariffs?: InternalTariff[];
}

export interface InternalTariff {
  id: number;
  internalCoverageId: number;
  masterTariffId: number;
  code: number;
  name: string;
  tariffGroup: string | null;
  treatmentType: TreatmentType;
  appliesWhen: AppliesWhen;
  calculationForm: string;
  sumForm: string;
  createdAt: string;
  updatedAt: string;
}

// CoverageMaster (Reinsurance)
export interface CoverageMaster {
  id: number;
  masterBranchId: number;
  masterCoverageId: number;
  currencyId: number;
  internalBranchId: number;
  internalCoverageId: number;
  dependsOnCoverageId: number | null;
  compareToCoverageId: number | null;
  mandatory: boolean;
  reinsuranceContractId: number | null;
  reinsuranceBranchId: number | null;
  pcndBranchCode: string | null;
  pcndCoverageCode: string | null;
  reinsuranceSumRule: SumRule | null;
  receiptSumRule: SumRule | null;
  calculationRoutine: boolean;
  inputProc: boolean;
  outputProc: boolean;
  status: RecordStatus;
  createdAt: string;
  updatedAt: string;
  masterBranch?: MasterBranch;
  masterCoverage?: MasterCoverage;
  currency?: Currency;
  internalBranch?: InternalBranch;
  internalCoverage?: InternalCoverage;
  reinsuranceContract?: ReinsuranceContract;
  reinsuranceBranch?: ReinsuranceBranch;
}

// Product
export interface Product {
  id: number;
  masterBranchId: number;
  internalBranchId: number;
  planName: string;
  subPlanName: string | null;
  allowsQuickEmission: boolean;
  currencyId: number;
  contractValidFrom: string;
  contractValidTo: string;
  annualCloseMonth: number;
  premiumGuaranteeDays: number;
  renewalFrequency: string;
  renewalType: string;
  emissionType: string;
  premiumDueFrequency: string;
  premiumDueType: string;
  status: RecordStatus;
  createdAt: string;
  updatedAt: string;
  masterBranch?: MasterBranch;
  internalBranch?: InternalBranch;
  currency?: Currency;
  coverages?: ProductCoverage[];
  producerAssignments?: ProducerProductAssignment[];
  certificationRuns?: CertificationRun[];
}

export interface ProductCoverage {
  id: number;
  productId: number;
  coverageMasterId: number;
  internalCoverageId: number;
  name: string;
  validFrom: string;
  validTo: string;
  createdAt: string;
  updatedAt: string;
  tariff?: ProductCoverageTariff;
}

export interface ProductCoverageTariff {
  id: number;
  productCoverageId: number;
  minSumInsured: number;
  maxSumInsured: number;
  premium: number;
  validFrom: string;
  validTo: string;
}

// Producer
export interface Producer {
  id: number;
  code: string;
  name: string;
  type: ProducerType;
  legacyCode: string | null;
  status: RecordStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProducerProductAssignment {
  id: number;
  productId: number;
  producerId: number;
  scope: AssignmentScope;
  createdAt: string;
  producer?: Producer;
}

// Certification
export interface CertificationRun {
  id: number;
  productId: number;
  environment: CertificationEnvironment;
  status: CertificationStatus;
  notes: string | null;
  certifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// Catalogs
export interface Currency {
  id: number;
  code: string;
  name: string;
  symbol: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReinsuranceContract {
  id: number;
  code: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReinsuranceBranch {
  id: number;
  code: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

// Audit
export interface AuditLog {
  id: string;
  userId: string;
  action: AuditAction;
  entityType: string;
  entityId: string;
  productId: number | null;
  summary: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Request DTOs
export interface CreateMasterBranchDto {
  code: number;
  name: string;
  alias1?: string;
  alias2?: string;
  status?: RecordStatus;
}

export interface CreateMasterBranchWizardDto {
  code: number;
  name: string;
  alias1?: string;
  coverages: {
    code: number;
    name: string;
    validFrom: string;
    validTo: string;
    status?: RecordStatus;
    tariffs: {
      code: number;
      name: string;
      validFrom: string;
      validTo: string;
    }[];
  }[];
}

export interface CreateInternalBranchDto {
  code: number;
  name: string;
  masterBranchId: number;
  group?: string;
  imageHandling?: boolean;
  status?: RecordStatus;
}

export interface SetupInternalBranchDto {
  counters: { concept: string; value: string }[];
  masks: {
    type: DocumentMaskType;
    segments: {
      position: number;
      token: string;
      useSeparator?: boolean;
      separator?: string;
    }[];
  }[];
}

export interface CreateInternalCoverageDto {
  code: number;
  internalBranchId: number;
  masterCoverageId: number;
  name: string;
  coverageGroup?: string;
  sumInsuredRequiredAtLevel?: boolean;
  treatmentType?: TreatmentType;
  appliesWhen?: AppliesWhen;
  calculationForm?: string;
  sumForm?: string;
}

export interface CreateInternalCoverageWithTariffDto {
  coverage: CreateInternalCoverageDto;
  tariff: {
    code: number;
    name: string;
    masterTariffId: number;
    tariffGroup?: string;
    treatmentType?: TreatmentType;
    appliesWhen?: AppliesWhen;
    calculationForm?: string;
    sumForm?: string;
  };
}

export interface CreateCoverageMasterDto {
  masterBranchId: number;
  masterCoverageId: number;
  currencyId: number;
  internalBranchId: number;
  internalCoverageId: number;
  dependsOnCoverageId?: number;
  compareToCoverageId?: number;
  mandatory?: boolean;
  reinsuranceContractId?: number;
  reinsuranceBranchId?: number;
  pcndBranchCode?: string;
  pcndCoverageCode?: string;
  reinsuranceSumRule?: SumRule;
  receiptSumRule?: SumRule;
  calculationRoutine?: boolean;
  inputProc?: boolean;
  outputProc?: boolean;
  status?: RecordStatus;
}

export interface CreateProductWizardDto {
  masterBranchId: number;
  internalBranchId: number;
  planName: string;
  subPlanName?: string;
  allowsQuickEmission?: boolean;
  currencyId: number;
  contractValidity: { from: string; to: string };
  annualCloseMonth: number;
  premiumGuaranteeDays: number;
  renewalFrequency: string;
  renewalType: string;
  emissionType: string;
  premiumDueFrequency: string;
  premiumDueType: string;
  coverages: {
    coverageMasterId: number;
    internalCoverageId: number;
    name: string;
    validFrom: string;
    validTo: string;
    tariff?: {
      minSumInsured: number;
      maxSumInsured: number;
      premium: number;
      validFrom: string;
      validTo: string;
    };
  }[];
}

export interface AssignProducersDto {
  producerIds?: number[];
  assignToAll?: boolean;
}

export interface CertifyProductDto {
  environment: CertificationEnvironment;
  status: CertificationStatus;
  notes?: string;
}

export interface CreateProducerDto {
  code: string;
  name: string;
  type: ProducerType;
  legacyCode?: string;
  status?: RecordStatus;
}

export interface EmitPreview {
  emitible: boolean;
  issues: string[];
  product: Product;
}
