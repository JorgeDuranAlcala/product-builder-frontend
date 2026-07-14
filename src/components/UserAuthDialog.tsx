import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Typography,
} from '@mui/material';
import KeyIcon from '@mui/icons-material/Key';
import { useAuth } from '../context/AuthContext';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function UserAuthDialog({ open, onClose }: Props) {
  const { userId, setUserId } = useAuth();
  const [inputId, setInputId] = useState(userId);

  const handleSave = () => {
    if (inputId.trim()) {
      setUserId(inputId.trim());
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <KeyIcon color="primary" />
        Identificación de Usuario
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Ingresá tu ID de usuario. Este ID se enviará en el header <code>X-User-Id</code> para todas las operaciones de escritura.
        </Typography>
        <TextField
          autoFocus
          fullWidth
          label="ID de Usuario"
          value={inputId}
          onChange={(e) => setInputId(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          placeholder="ej: admin@example.com"
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">Cancelar</Button>
        <Button onClick={handleSave} variant="contained" disabled={!inputId.trim()}>
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
