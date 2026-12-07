import { useEffect, useMemo, useState } from 'react';
import { Card, Row, Col, Form, Button, Alert, Table, Badge, Spinner, InputGroup } from 'react-bootstrap';
import { FiSearch, FiRefreshCw, FiExternalLink } from 'react-icons/fi';
import { productApi, warrantyApi } from '../services/api.js';

export default function Warranty() {
  const [categories, setCategories] = useState([]);
  const [sourceUrl, setSourceUrl] = useState('');
  const [fetchedAt, setFetchedAt] = useState('');
  const [stored, setStored] = useState([]);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [lookup, setLookup] = useState({ productCode: '', name: '', finish: '', productType: '' });
  const [result, setResult] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [categoriesRes, storedRes] = await Promise.all([warrantyApi.categories(), warrantyApi.list()]);
      const data = categoriesRes.data.data || {};
      setCategories(data.categories || []);
      setSourceUrl(data.sourceUrl || '');
      setFetchedAt(data.fetchedAt || '');
      setStored(storedRes.data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter((row) => {
      const matchesCategory = !categoryFilter || row.category === categoryFilter;
      const haystack = `${row.product} ${row.category} ${row.durationText}`.toLowerCase();
      return matchesCategory && (!q || haystack.includes(q));
    });
  }, [categories, query, categoryFilter]);

  const categoriesWithRows = useMemo(() => {
    const map = new Map();
    filtered.forEach((row) => {
      if (!map.has(row.category)) map.set(row.category, []);
      map.get(row.category).push(row);
    });
    return [...map.entries()];
  }, [filtered]);

  async function runVerify(payload = lookup) {
    setVerifying(true);
    setResult(null);
    try {
      const res = await productApi.verify(payload);
      const data = res.data.data || {};
      const item = data.official || data.closest?.[0] || null;
      const warranty = data.warranty;
      if (!warranty) {
        setError(data.message || 'No warranty result found.');
        return;
      }
      setResult({
        ...warranty,
        itemCode: item?.code || payload.productCode,
        itemName: item?.name || payload.name || '',
        itemRange: item?.range || '',
        itemSourceUrl: item?.sourceUrl || '',
        exact: Boolean(data.official),
        basedOnClosest: Boolean(data.warrantyBasedOnClosest),
        closest: data.closest || [],
        lookupMessage: data.message || '',
      });
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setVerifying(false);
    }
  }

  async function handleVerify(event) {
    event.preventDefault();
    await runVerify(lookup);
  }

  useEffect(() => {
    const code = lookup.productCode.trim();
    if (!code || code.length < 8) {
      setResult(null);
      return;
    }
    const timer = setTimeout(() => {
      runVerify(lookup);
    }, 600);
    return () => clearTimeout(timer);
    // The auto lookup is intentionally keyed to the lookup fields, not the function identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lookup.productCode, lookup.name, lookup.finish, lookup.productType]);

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
        <div>
          <h1 className="h3 mb-1">Warranty database</h1>
          <div className="text-muted small">
            Official Jaquar warranty rows, verified by component and finish. The application never invents a warranty period.
          </div>
        </div>
        <Button variant="outline-secondary" size="sm" onClick={load} disabled={loading}>
          <FiRefreshCw className="me-1" /> Refresh from official site
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Row className="g-3">
        <Col xl={4}>
          <Card className="mb-3">
            <Card.Header><strong>Warranty lookup</strong></Card.Header>
            <Card.Body>
              <Form onSubmit={handleVerify}>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold">Product code *</Form.Label>
                  <Form.Control
                    value={lookup.productCode}
                    onChange={(e) => setLookup((prev) => ({ ...prev, productCode: e.target.value.toUpperCase() }))}
                    placeholder="HSH-BCH-85537M"
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold">Product name</Form.Label>
                  <Form.Control value={lookup.name} onChange={(e) => setLookup((prev) => ({ ...prev, name: e.target.value }))} />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold">Finish</Form.Label>
                  <Form.Control value={lookup.finish} onChange={(e) => setLookup((prev) => ({ ...prev, finish: e.target.value }))} />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Product type</Form.Label>
                  <Form.Control value={lookup.productType} onChange={(e) => setLookup((prev) => ({ ...prev, productType: e.target.value }))} />
                </Form.Group>
                <Button type="submit" variant="dark" disabled={verifying || !lookup.productCode.trim()}>
                  {verifying ? <Spinner size="sm" className="me-1" /> : <FiSearch className="me-1" />}
                  Verify warranty
                </Button>
              </Form>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header><strong>Stored warranty rows</strong></Card.Header>
            <Card.Body className="p-0">
              {stored.length === 0 ? (
                <div className="p-3 text-muted small">No stored warranty rows yet.</div>
              ) : (
                <Table size="sm" responsive hover className="mb-0 align-middle">
                  <tbody>
                    {stored.map((row) => (
                      <tr key={row._id}>
                        <td>
                          <div className="fw-semibold">{row.category}</div>
                          <div className="small text-muted">{row.productLine || row.description}</div>
                        </td>
                        <td className="text-end text-nowrap">{row.durationText}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col xl={8}>
          <Card className="mb-3">
            <Card.Header><strong>Verification result</strong></Card.Header>
            <Card.Body>
              {!result ? (
                <div className="text-muted small">
                  {verifying ? (
                    <>
                      <Spinner size="sm" className="me-1" /> Looking up item…
                    </>
                  ) : (
                    <>
                      Enter a product code and its finish to resolve the official warranty row. Ambiguous cases show the
                      applicable options instead of guessing.
                    </>
                  )}
                </div>
              ) : (
                <>
                  {result.basedOnClosest && (
                    <Alert variant="warning" className="py-2 small mb-2">
                      No exact official page for <code>{lookup.productCode}</code>. Closest official variant:{' '}
                      <code>{result.itemCode}</code> — {result.itemName} {result.itemRange ? `· ${result.itemRange}` : ''}.
                      The warranty below is for the closest variant.
                    </Alert>
                  )}
                  <div className="small mb-2">
                    <strong>Item:</strong>{' '}
                    {result.itemCode ? <code>{result.itemCode}</code> : '—'}
                    {result.itemName ? ` — ${result.itemName}` : ''}
                    {result.itemRange ? ` · ${result.itemRange}` : ''}
                    {result.itemSourceUrl && (
                      <>
                        {' '}· <a href={result.itemSourceUrl} target="_blank" rel="noreferrer">Official page</a>
                      </>
                    )}
                  </div>
                  {!result.basedOnClosest && result.lookupMessage && (
                    <div className="small text-muted mb-2">{result.lookupMessage}</div>
                  )}
                  {result.basedOnClosest && result.closest?.length > 1 && (
                    <div className="small text-muted mb-2">
                      Other closest variants:{' '}
                      {result.closest.slice(1).map((c) => `${c.code} — ${c.name}`).join(' · ')}
                    </div>
                  )}
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <Badge bg={result.status === 'verified' ? 'success' : result.status === 'needs_review' ? 'warning' : 'secondary'}>
                      {result.status}
                    </Badge>
                    {result.category && <><strong>{result.category}</strong></>}
                    {result.durationText && <>· <strong>{result.durationText}</strong></>}
                    {result.product && <>· <span className="text-muted">{result.product}</span></>}
                  </div>
                  <p className="small mb-2">{result.message}</p>
                  {result.sourceUrl && (
                    <a href={result.sourceUrl} target="_blank" rel="noreferrer" className="small text-break">
                      Official warranty source <FiExternalLink />
                    </a>
                  )}
                  {result.options?.length > 0 && (
                    <div className="mt-3">
                      <div className="small fw-semibold mb-2">Applicable official rows</div>
                      <Table size="sm" bordered className="mb-0">
                        <thead>
                          <tr>
                            <th>Category</th>
                            <th>Product / component</th>
                            <th className="text-end">Duration</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.options.map((option, index) => (
                            <tr key={index}>
                              <td>{option.category}</td>
                              <td>{option.product}</td>
                              <td className="text-end">{option.durationText}</td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  )}
                </>
              )}
            </Card.Body>
          </Card>

          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <strong>Official warranty table</strong>
              <Badge bg="secondary">{filtered.length} rows</Badge>
            </Card.Header>
            <Card.Body>
              <Row className="g-2 mb-3">
                <Col md={6}>
                  <InputGroup>
                    <InputGroup.Text><FiSearch /></InputGroup.Text>
                    <Form.Control
                      placeholder="Filter product or category"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </InputGroup>
                </Col>
                <Col md={6}>
                  <Form.Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                    <option value="">All categories</option>
                    {[...new Set(categories.map((row) => row.category))].filter(Boolean).map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </Form.Select>
                </Col>
              </Row>

              {loading ? (
                <div className="text-center py-4"><Spinner animation="border" size="sm" /></div>
              ) : categories.length === 0 ? (
                <Alert variant="warning" className="mb-0">
                  The official warranty table could not be loaded. Check the connection and refresh.
                </Alert>
              ) : (
                <>
                  {categoriesWithRows.length === 0 && (
                    <div className="text-center text-muted py-4">No rows match the current filter.</div>
                  )}
                  {categoriesWithRows.map(([category, rows]) => (
                    <div key={category} className="mb-3">
                      <div className="fw-semibold small text-uppercase text-muted mb-1">{category || 'Other'}</div>
                      <Table size="sm" hover responsive className="mb-2 align-middle">
                        <thead>
                          <tr>
                            <th>Product / component</th>
                            <th className="text-end">Duration</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((row, index) => (
                            <tr key={`${row.product}-${index}`}>
                              <td>{row.product}</td>
                              <td className="text-end fw-semibold">{row.durationText}</td>
                              <td><Badge bg="success">{row.status}</Badge></td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  ))}
                </>
              )}

              <div className="mt-3 small text-muted">
                Source:{' '}
                {sourceUrl ? (
                  <a href={sourceUrl} target="_blank" rel="noreferrer">{sourceUrl}</a>
                ) : 'jaquar.com/en/bath-warranty'}
                {fetchedAt && <> · fetched {new Date(fetchedAt).toLocaleString()}</>}
                <div className="mt-1">
                  Coverage depends on the product, finish and component. The table is published by Jaquar; the
                  application does not create warranty periods.
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}