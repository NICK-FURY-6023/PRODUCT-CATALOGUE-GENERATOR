import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Table, Button, Alert, Badge, Spinner } from 'react-bootstrap';
import { FiDownload, FiEye, FiTrash2, FiPlus } from 'react-icons/fi';
import { posterApi } from '../services/api.js';
import { formatDate, formatDateTime } from '../utils/format.js';

const downloadFile = (url, filename) => {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename || 'jaquar-poster.pdf';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
};

export default function ExportHistory() {
  const [posters, setPosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await posterApi.list();
      setPosters(res.data.data || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totals = {
    all: posters.length,
    pdf: posters.filter((p) => p.format === 'pdf').length,
    png: posters.filter((p) => p.format === 'png').length,
    failed: posters.filter((p) => p.status === 'failed').length,
  };

  async function handleExport(poster, format) {
    setBusyId(poster._id);
    setError('');
    try {
      const res = format === 'pdf' ? await posterApi.exportPdf(poster._id) : await posterApi.exportPng(poster._id);
      const data = res.data.data || {};
      downloadFile(data.url, data.filename || `jaquar-${format}.${format}`);
      setNotice(`${format.toUpperCase()} exported for ${poster.productCode}.`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function handleDelete(poster) {
    if (!window.confirm(`Delete the poster record and its file for ${poster.productCode}?`)) return;
    setBusyId(poster._id);
    try {
      await posterApi.remove(poster._id);
      setNotice('Poster deleted.');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
        <div>
          <h1 className="h3 mb-1">Export history</h1>
          <div className="text-muted small">Every generated poster, its export format and verification status.</div>
        </div>
        <Button as={Link} to="/poster" variant="dark" size="sm">
          <FiPlus className="me-1" /> New poster
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {notice && <Alert variant="success" dismissible onClose={() => setNotice('')}>{notice}</Alert>}

      <Row className="g-2 mb-3">
        {[
          { label: 'All posters', value: totals.all },
          { label: 'PDF exports', value: totals.pdf },
          { label: 'PNG exports', value: totals.png },
          { label: 'Failed', value: totals.failed },
        ].map((item) => (
          <Col xs={6} md={3} key={item.label}>
            <Card className="stat-card">
              <Card.Body className="py-2">
                <div className="stat-value">{item.value}</div>
                <div className="stat-label">{item.label}</div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Card>
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-5"><Spinner animation="border" size="sm" /></div>
          ) : posters.length === 0 ? (
            <div className="text-center py-5 text-muted">
              No posters yet. Generate one from the poster generator.
              <div className="mt-2">
                <Link to="/poster" className="btn btn-sm btn-dark">Open poster generator</Link>
              </div>
            </div>
          ) : (
            <Table hover responsive size="sm" className="mb-0 align-middle">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Warranty</th>
                  <th>Format</th>
                  <th>Verification</th>
                  <th>Created</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posters.map((poster) => (
                  <tr key={poster._id}>
                    <td>
                      <div className="fw-semibold">{poster.productName}</div>
                      <div className="small text-muted">
                        <code>{poster.productCode}</code> · {poster.range || '—'}
                      </div>
                    </td>
                    <td className="small">
                      {poster.config?.warranty?.durationText || '—'}
                    </td>
                    <td>
                      <Badge bg={poster.format === 'pdf' ? 'dark' : 'primary'}>{poster.format?.toUpperCase()}</Badge>
                    </td>
                    <td>
                      <Badge bg={poster.verificationStatus === 'verified' ? 'success' : 'secondary'}>
                        {poster.verificationStatus}
                      </Badge>
                    </td>
                    <td className="small text-muted">
                      {formatDateTime(poster.createdAt)}
                      {poster.fileName && <div className="text-truncate" style={{ maxWidth: 220 }}>{poster.fileName}</div>}
                    </td>
                    <td className="text-end text-nowrap">
                      <Button
                        size="sm"
                        variant="dark"
                        className="me-1"
                        disabled={busyId === poster._id}
                        onClick={() => handleExport(poster, 'pdf')}
                        aria-label="Download PDF"
                      >
                        <FiDownload />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-dark"
                        className="me-1"
                        disabled={busyId === poster._id}
                        onClick={() => handleExport(poster, 'png')}
                        aria-label="Download PNG"
                      >
                        <FiDownload />
                      </Button>
                      <Button
                        as={Link}
                        to={`/poster?product=${poster.product}`}
                        size="sm"
                        variant="outline-secondary"
                        className="me-1"
                        aria-label="Open poster"
                      >
                        <FiEye />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-danger"
                        disabled={busyId === poster._id}
                        onClick={() => handleDelete(poster)}
                        aria-label="Delete poster"
                      >
                        <FiTrash2 />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </>
  );
}