import { Alert, Badge, Button, Card, Col, ListGroup, Row, Table } from 'react-bootstrap';
import StatusBadge from './StatusBadge.jsx';
import {
  fieldLabel,
  fieldStatusLabel,
  fieldStatusVariant,
  formatINR,
  isVerifiedStatus,
} from '../utils/format.js';

export default function VerificationPanel({
  result,
  busy = false,
  onApply,
  onUseVariant,
  onWarrantyOption,
  showActions = true,
}) {
  if (!result) {
    return (
      <Card className="verification-panel">
        <Card.Body>
          <div className="text-muted">
            Enter a product code and choose <strong>Verify Official Product</strong>. The service looks up the official
            Jaquar product page, compares the pasted details, and reports conflicts or missing data.
          </div>
        </Card.Body>
      </Card>
    );
  }

  const alertVariant = result.status === 'verified'
    ? 'success'
    : result.status === 'conflict'
      ? 'danger'
      : result.status === 'not_found'
        ? 'warning'
        : 'info';

  return (
    <Card className="verification-panel">
      <Card.Header className="d-flex justify-content-between align-items-center">
        <strong>Official verification</strong>
        <StatusBadge status={result.status} />
      </Card.Header>
      <Card.Body>
        <Alert variant={alertVariant} className="py-2 small">
          {result.message}
        </Alert>

        {result.closest?.length > 0 && (
          <div className="mb-3">
            <div className="fw-semibold small mb-2">Closest official variants</div>
            <Row className="g-2">
              {result.closest.map((variant, index) => (
                <Col md={6} key={`${variant.code}-${index}`}>
                  <div className="closest-card">
                    <div className="d-flex justify-content-between gap-2">
                      <strong>{variant.code}</strong>
                      <Badge bg="light" text="dark" className="fw-normal">
                        {variant.finish || '—'}
                      </Badge>
                    </div>
                    <div className="small text-truncate">{variant.name}</div>
                    <div className="small text-muted">
                      {formatINR(variant.mrp)} {variant.compatibility ? `· ${variant.compatibility}` : ''}
                    </div>
                    <div className="small text-break text-muted mb-2">{variant.sourceUrl}</div>
                    <Button size="sm" variant="outline-dark" onClick={() => onUseVariant?.(variant)}>
                      Use this official variant
                    </Button>
                  </div>
                </Col>
              ))}
            </Row>
          </div>
        )}

        {result.official && (
          <>
            <div className="source-links mb-3">
              <div className="fw-semibold small mb-1">Official source</div>
              <ListGroup flush>
                {(result.sourceUrls?.length ? result.sourceUrls : [{ label: 'Official Product Page', url: result.sourceUrl }]).map(
                  (source) => (
                    <ListGroup.Item className="px-0 py-1" key={source.url}>
                      <a href={source.url} target="_blank" rel="noreferrer" className="small text-break">
                        {source.label}: {source.url}
                      </a>
                    </ListGroup.Item>
                  )
                )}
              </ListGroup>
            </div>

            {result.warranty && (
              <div className="official-warranty mb-3">
                <div className="fw-semibold small mb-1">Warranty from the official table</div>
                {result.warranty.status === 'verified' ? (
                  <div className="small">
                    <strong>{result.warranty.durationText}</strong>
                    {result.warranty.product ? ` — ${result.warranty.product}` : ''}
                    <div className="text-muted">{result.warranty.message}</div>
                  </div>
                ) : result.warranty.status === 'needs_review' ? (
                  <div>
                    <div className="small text-muted mb-2">{result.warranty.message}</div>
                    <div className="d-flex flex-wrap gap-1">
                      {(result.warranty.options || []).map((option, idx) => (
                        <Button
                          key={idx}
                          size="sm"
                          variant="outline-dark"
                          onClick={() => onWarrantyOption?.(option)}
                        >
                          {option.durationText} · {option.product}
                        </Button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="small text-muted">{result.warranty.message}</div>
                )}
              </div>
            )}

            <Table size="sm" responsive className="verification-table mb-3">
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Entered</th>
                  <th>Official</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(result.verificationRecords || []).map((record) => (
                  <tr key={record.field} className={record.status === 'conflict' ? 'table-danger' : ''}>
                    <td>{fieldLabel(record.field)}</td>
                    <td className="text-break">{record.entered || '—'}</td>
                    <td className="text-break">{record.official || '—'}</td>
                    <td>
                      <Badge bg={fieldStatusVariant(record.status)} pill>
                        {fieldStatusLabel(record.status)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>

            {result.verificationRecords?.some((r) => r.status === 'unavailable') && (
              <div className="small text-muted mb-2">
                Fields marked “Not published” are omitted from the poster rather than filled with guesses.
              </div>
            )}
          </>
        )}

        {showActions && result.official && (
          <div className="d-flex flex-wrap gap-2">
            <Button variant="dark" size="sm" onClick={() => onApply?.(result.official)} disabled={busy}>
              {busy ? 'Applying…' : 'Use official values'}
            </Button>
            {!isVerifiedStatus(result.status) && (
              <Button variant="outline-secondary" size="sm" onClick={() => onApply?.(result.official)} disabled={busy}>
                Review and apply
              </Button>
            )}
          </div>
        )}

        <div className="small text-muted mt-2">
          Official values come from the published Jaquar page. Anything you type afterwards is manual until you verify
          it again.
        </div>
      </Card.Body>
    </Card>
  );
}