import { Alert, AlertTitle, Button } from '@mui/material';

interface Props {
  message: string;
  onRetry?: () => void;
}

export default function ErrorAlert({ message, onRetry }: Props) {
  return (
    <Alert
      severity="error"
      action={onRetry && <Button onClick={onRetry} size="small">Reintentar</Button>}
    >
      <AlertTitle>Error</AlertTitle>
      {message}
    </Alert>
  );
}
