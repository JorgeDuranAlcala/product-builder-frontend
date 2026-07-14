import { Chip } from '@mui/material';
import type { RecordStatus, CertificationStatus } from '../types/models';

interface Props {
  status: RecordStatus | CertificationStatus | string;
}

export default function StatusChip({ status }: Props) {
  const colorMap: Record<string, 'success' | 'error' | 'warning' | 'info' | 'default'> = {
    VIGENTE: 'success',
    INACTIVO: 'error',
    PASSED: 'success',
    FAILED: 'error',
    PENDING: 'warning',
  };

  return (
    <Chip
      label={status}
      color={colorMap[status] || 'default'}
      size="small"
      variant="outlined"
    />
  );
}
