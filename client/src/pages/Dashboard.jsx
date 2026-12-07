import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Col, Row, Badge, Button, Table, Alert, Spinner } from 'react-bootstrap';
import {
  FiBox,
  FiCheckCircle,
  FiAlertTriangle,
  FiImage,
  FiPlus,
  FiArrowRight,
} from 'react-icons/fi';
import { productApi, posterApi, settingsApi } from '../services/api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatINR, formatDate, isVerifiedStatus } from '../utils/format.js';

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [posters, setPosters] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([productApi.list(), posterApi.list(), settingsApi.get()])
      .then(([productsRes, postersRes, settingsRes]) => {
        if (!active) return;
        const payload = productsRes.data.data || {};
        setProducts(payload.products || []);
        setCategories(payload.categories || []);
        setPosters(postersRes.data.data || []);
        setSettings(settingsRes.data.data || {});
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categoryName = (category) => {
    const id = typeof category === 'object' ? category?._id : category;
    return categories.find((c) => c._id === id)?.name || '—';
  };

  const verifiedCount = products.filter((p) => p.status === 'verified').length;
  const partialCount = products.filter((p) => p.status === 'partially_verified').length;
  const unverifiedCount = products.filter((p) => p.status === 'unverified' || p.status === 'draft').length;
  const recent = [...products].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 6);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" />
        <div className="text-muted mt-2">Loading dashboard…</div>
      </div>
    );
  }

  return (
    <>
      {error && <Alert variant="danger">{error}</Alert>}

      <Row className="g-3 mb-3">
        <Col xs={12} sm={6} xl={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon"><FiBox /></div>
              <div>
                <div className="stat-value">{products.length}</div>
                <div className="stat-label">Products in library</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <Card className="stat-card stat-card--success">
            <Card.Body>
              <div className="stat-icon"><FiCheckCircle /></div>
              <div>
                <div className="stat-value">{verifiedCount}</div>
                <div className="stat-label">Fully verified</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <Card className="stat-card stat-card--warning">
            <Card.Body>
              <div className="stat-icon"><FiAlertTriangle /></div>
              <div>
                <div className="stat-value">{partialCount + unverifiedCount}</div>
                <div className="stat-label">Needs review</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon"><FiImage /></div>
              <div>
                <div className="stat-value">{posters.length}</div>
                <div className="stat-label">Posters generated</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="g-3">
        <Col xl={8}>
          <Card className="mb-3">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <strong>Recent products</strong>
              <Button as={Link} to="/products" size="sm" variant="outline-dark">
                View library <FiArrowRight className="ms-1" />
              </Button>
            </Card.Header>
            <Card.Body className="p-0">
              <Table hover size="sm" responsive className="mb-0 align-middle">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Code</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">
                        No products yet. Add the first one or seed the demo catalogue.
                      </td>
                    </tr>
                  )}
                  {recent.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <div className="fw-semibold">{product.name}</div>
                        <div className="small text-muted">{product.range || '—'}</div>
                      </td>
                      <td><code>{product.productCode}</code></td>
                      <td>{categoryName(product.category)}</td>
                      <td><StatusBadge status={product.status} /></td>
                      <td className="text-end text-nowrap">
                        <Button as={Link} to={`/products/${product._id}`} size="sm" variant="outline-dark" className="me-1">
                          Edit
                        </Button>
                        <Button as={Link} to={`/poster?product=${product._id}`} size="sm" variant="dark">
                          Poster
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={4}>
          <Card className="mb-3">
            <Card.Header><strong>Quick actions</strong></Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Button as={Link} to="/products/new" variant="dark">
                  <FiPlus className="me-1" /> Add new product
                </Button>
                <Button as={Link} to="/verification" variant="outline-dark">Verify an official product</Button>
                <Button as={Link} to="/poster" variant="outline-dark">Generate a poster</Button>
                <Button as={Link} to="/warranty" variant="outline-secondary">Open warranty database</Button>
              </div>
            </Card.Body>
          </Card>

          <Card className="mb-3">
            <Card.Header><strong>Verification policy</strong></Card.Header>
            <Card.Body>
              <ul className="small mb-0">
                <li>Official pages and the warranty table are checked live.</li>
                <li>Manual edits are never labelled as officially verified.</li>
                <li>Unavailable fields are omitted from the poster.</li>
                <li>Conflicting codes and values are highlighted before saving.</li>
              </ul>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header><strong>Demo catalogue</strong></Card.Header>
            <Card.Body className="small">
              <div className="mb-2">
                <div className="fw-semibold">Alive Maze Metal Hand Shower</div>
                <code>HSH-BCH-85537M</code> · ₹3,500
              </div>
              <div className="mb-2">
                <div className="fw-semibold">Thermostatic Shower Mixer</div>
                <code>VGP-GRF-81661NK</code> · ₹10,300
              </div>
              <div className="text-muted">
                Both are seeded with official source links. Flow rates for the first product and pressure/temperature
                for the second are dealer-supplied where the selected page does not publish them.
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {settings?.dealerLogo?.url && (
        <div className="text-muted small mt-2">Dealer logo loaded for posters: {settings.dealerLogo.url}</div>
      )}
    </>
  );
}