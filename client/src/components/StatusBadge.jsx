import { Badge } from 'react-bootstrap';
import { statusLabel, statusVariant } from '../utils/format.js';

export default function StatusBadge({ status, text, className = '' }) {
  return (
    <Badge bg={statusVariant(status)} pill className={className}>
      {text || statusLabel(status)}
    </Badge>
  );
}