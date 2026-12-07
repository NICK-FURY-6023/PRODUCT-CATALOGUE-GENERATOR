import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Card, Table, Button, Form, InputGroup, Badge, Alert, Spinner } from 'react-bootstrap';
import { FiPlus, FiEdit2, FiImage, FiCopy, FiTrash2, FiSearch } from 'react-icons/fi';
import { productApi } from '../services/api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatINR, formatDate } from '../utils/format.js';

const STATUSES = [
  { value: '', label: 'All statuses' },
  { value: 'verified', label: 'Verified' },
  { value: 'partially_verified', label: 'Partially verified' },
  { value: 'unverified', label: 'Unverified' },
  { value: 'draft', label: 'Draft' },
];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await productApi.list();
      const payload = res.data.data || {};
      setProducts(payload.products || []);
      setCategories(payload.categories || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (location.state?.message) {
      setNotice(location.state.message);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  const categoryName = (category) => {
    const id = typeof category === 'object' ? category?._id : category;
    return categories.find((c) => c._id === id)?.name || '—';
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesStatus = !status || product.status === status;
      const haystack = `${product.name} ${product.productCode} ${product.range} ${product.finish}`.toLowerCase();
      return matchesStatus && (!query || haystack.includes(query));
    });
  }, [products, search, status]);

  async function handleDuplicate(product) {
    setBusyId(product._id);
    try {
      const res = await productApi.duplicate(product._id);
      setNotice(`Duplicate created as ${res.data.data.productCode}.`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete ${product.name} (${product.productCode})? This cannot be undone.`)) return;
    setBusyId(product._id);
    try {
      await productApi.remove(product._id);
      setNotice('Product deleted.');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  return (
    <>
      <Card className="mb-3">
        <Card.Body className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
          <div>
            <div className="h4 mb-1">Product Library</div>
            <div className="text-muted small">
              {products.length} products · verified records stay separate from manual edits
            </div>
          </div>
          <div className="d-flex gap-2">
            <Button as={Link} to="/verification" variant="outline-dark" size="sm">Verify a product</Button>
            <Button as={Link} to="/products/new" variant="dark" size="sm">
              <FiPlus className="me-1" /> New product
            </Button>
          </div>
        </Card.Body>
      </Card>

      {notice && <Alert variant="success" dismissible onClose={() => setNotice('')}>{notice}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Card>
        <Card.Body>
          <Row className="g-2 mb-3">
            <Col xs={12} md={5}>
              <InputGroup>
                <InputGroup.Text><FiSearch /></InputGroup.Text>
                <Form.Control
                  placeholder="Search name, code, range or finish"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col xs={12} md={4}>
              <Form.Select value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUSES.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </Form.Select>
            </Col>
            <Col xs={12} md={3} className="text-md-end">
              <Button variant="outline-secondary" size="sm" onClick={() => { setSearch(''); setStatus(''); }}>
                Clear filters
              </Button>
            </Col>
          </Row>

          {loading ? (
            <div className="text-center py-5"><Spinner animation="border" size="sm" /></div>
          ) : (
            <Table hover responsive size="sm" className="mb-0 align-middle">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Code</th>
                  <th>Category</th>
                  <th>Finish</th>
                  <th className="text-end">MRP</th>
                  <th>Status</th>
                  <th>Updated</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-4">
                      No products match the current filters.
                    </td>
                  </tr>
                )}
                {filtered.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="fw-semibold">{product.name}</div>
                      <div className="small text-muted">{product.range || '—'}</div>
                    </td>
                    <td><code>{product.productCode}</code></td>
                    <td>{categoryName(product.category)}</td>
                    <td>{product.finish || '—'}</td>
                    <td className="text-end">{formatINR(product.mrp)}</td>
                    <td><StatusBadge status={product.status} /></td>
                    <td className="small text-muted">{formatDate(product.updatedAt)}</td>
                    <td className="text-end text-nowrap">
                      <Button
                        as={Link}
                        to={`/products/${product._id}`}
                        size="sm"
                        variant="outline-dark"
                        className="me-1"
                        aria-label="Edit product"
                      >
                        <FiEdit2 />
                      </Button>
                      <Button
                        as={Link}
                        to={`/poster?product=${product._id}`}
                        size="sm"
                        variant="dark"
                        className="me-1"
                        aria-label="Open poster"
                      >
                        <FiImage />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        className="me-1"
                        disabled={busyId === product._id}
                        onClick={() => handleDuplicate(product)}
                        aria-label="Duplicate product"
                      >
                        <FiCopy />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-danger"
                        disabled={busyId === product._id}
                        onClick={() => handleDelete(product)}
                        aria-label="Delete product"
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