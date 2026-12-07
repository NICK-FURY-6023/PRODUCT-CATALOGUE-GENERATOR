import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Col, Row, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { FiSearch, FiCheck, FiFileText } from 'react-icons/fi';
import { productApi } from '../services/api.js';
import VerificationPanel from '../components/VerificationPanel.jsx';

const emptyForm = {
  productCode: '',
  name: '',
  finish: '',
  mrp: '',
  dimensions: '',
  compatibility: '',
  description: '',
  productType: '',
};

export default function Verification() {
  const [form, setForm] = useState(emptyForm);
  const [result, setResult] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const set = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  async function handleVerify(event) {
    event.preventDefault();
    setVerifying(true);
    setError('');
    setResult(null);
    try {
      const res = await productApi.verify(form);
      setResult(res.data.data);
      if (res.data.data?.status === 'not_found') {
        setError(res.data.data.message || 'No official product page was found.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setVerifying(false);
    }
  }

  function handleCreate() {
    if (!result?.official) return;
    navigate('/products/new', { state: { verification: result } });
  }

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
        <div>
          <h1 className="h3 mb-1">Product verification</h1>
          <div className="text-muted small">
            Check pasted details against the official jaquar.com product page and warranty table. Conflicts are shown,
            not overwritten.
          </div>
        </div>
        <Button as={Link} to="/products/new" variant="outline-dark" size="sm">
          <FiFileText className="me-1" /> New product
        </Button>
      </div>

      <Row className="g-3">
        <Col xl={5}>
          <Card>
            <Card.Header><strong>Paste product details</strong></Card.Header>
            <Card.Body>
              <Form onSubmit={handleVerify}>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold">Product code *</Form.Label>
                  <Form.Control value={form.productCode} onChange={set('productCode')} placeholder="HSH-BCH-85537M" />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold">Product name</Form.Label>
                  <Form.Control value={form.name} onChange={set('name')} />
                </Form.Group>
                <Row className="g-2">
                  <Col xs={6}>
                    <Form.Group className="mb-2">
                      <Form.Label className="small fw-semibold">Finish</Form.Label>
                      <Form.Control value={form.finish} onChange={set('finish')} />
                    </Form.Group>
                  </Col>
                  <Col xs={6}>
                    <Form.Group className="mb-2">
                      <Form.Label className="small fw-semibold">MRP (INR)</Form.Label>
                      <Form.Control type="number" min="0" step="0.01" value={form.mrp} onChange={set('mrp')} />
                    </Form.Group>
                  </Col>
                </Row>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold">Dimensions</Form.Label>
                  <Form.Control value={form.dimensions} onChange={set('dimensions')} placeholder="63 × 95 mm" />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold">Compatibility</Form.Label>
                  <Form.Control value={form.compatibility} onChange={set('compatibility')} />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold">Product type</Form.Label>
                  <Form.Control value={form.productType} onChange={set('productType')} placeholder="Hand Shower" />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Description</Form.Label>
                  <Form.Control as="textarea" rows={3} value={form.description} onChange={set('description')} />
                </Form.Group>
                <Button type="submit" variant="dark" disabled={verifying || !form.productCode.trim()}>
                  {verifying ? <Spinner size="sm" className="me-1" /> : <FiSearch className="me-1" />}
                  Verify Official Product
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={7}>
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <strong>Official comparison</strong>
              {result?.official && (
                <Button size="sm" variant="dark" onClick={handleCreate}>
                  <FiCheck className="me-1" /> Create product
                </Button>
              )}
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="warning">{error}</Alert>}
              <VerificationPanel
                result={result}
                busy={verifying}
                onApply={() => {}}
                onUseVariant={() => {}}
                onWarrantyOption={() => {}}
              />
              {result?.official && (
                <div className="small text-muted mt-2">
                  “Create product” opens the product form with the official values applied. Review the highlighted
                  conflicts, save the product, then generate the poster.
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}