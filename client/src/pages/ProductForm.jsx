import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Card,
  Col,
  Row,
  Form,
  Button,
  Alert,
  Spinner,
  Table,
  Badge,
  ListGroup,
  Accordion,
} from 'react-bootstrap';
import { FiSave, FiImage, FiRefreshCw, FiCheck } from 'react-icons/fi';
import { productApi, warrantyApi, settingsApi } from '../services/api.js';
import VerificationPanel from '../components/VerificationPanel.jsx';
import FeatureEditor from '../components/FeatureEditor.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatDate, formatINR } from '../utils/format.js';

const emptyForm = () => ({
  productCode: '',
  name: '',
  range: '',
  finish: '',
  mrp: '',
  mrpCurrency: 'INR',
  inclusiveOfTaxes: true,
  category: '',
  productType: '',
  material: '',
  dimensions: '',
  compatibility: '',
  workingPressure: '',
  waterTemperature: '',
  flowType: '',
  flowRate: '',
  specialTechnology: '',
  cleaningSystem: '',
  installationRequirement: '',
  description: '',
  features: [],
  warrantyCategory: '',
  warrantyProduct: '',
  warrantyDurationYears: '',
  warrantyDurationText: '',
  warrantyStatus: 'unavailable',
  status: 'draft',
  verificationNote: '',
  pastedText: '',
});

function formFromProduct(product, category, warranty) {
  const flowRates = Array.isArray(product.flowRates) ? product.flowRates : [];
  return {
    ...emptyForm(),
    productCode: product.productCode || '',
    name: product.name || '',
    range: product.range || '',
    finish: product.finish || '',
    mrp: product.mrp === null || product.mrp === undefined ? '' : String(product.mrp),
    mrpCurrency: product.mrpCurrency || 'INR',
    inclusiveOfTaxes: product.inclusiveOfTaxes !== false,
    category: category?._id || product.category || '',
    productType: product.productType || '',
    material: product.material || '',
    dimensions: product.dimensions || '',
    compatibility: product.compatibility || '',
    workingPressure: product.workingPressure || '',
    waterTemperature: product.waterTemperature || '',
    flowType: product.flowType || '',
    flowRate:
      product.flowRate ||
      (flowRates.length
        ? flowRates.map((f) => `${f.pressure}: ${f.rate}`).join('; ')
        : ''),
    specialTechnology: product.specialTechnology || '',
    cleaningSystem: product.cleaningSystem || '',
    installationRequirement: product.installationRequirement || '',
    description: product.description || '',
    features: Array.isArray(product.features) ? product.features : [],
    warrantyCategory: product.warrantyCategory || warranty?.category || '',
    warrantyProduct: product.warrantyProduct || '',
    warrantyDurationYears:
      product.warrantyDurationYears || warranty?.durationYears || '',
    warrantyDurationText:
      product.warrantyDurationText || warranty?.durationText || '',
    warrantyStatus: product.warrantyStatus || warranty?.status || 'unavailable',
    status: product.status || 'draft',
    verificationNote: product.verificationNote || '',
  };
}

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [warrantyOptions, setWarrantyOptions] = useState([]);
  const [warrantyKey, setWarrantyKey] = useState('');
  const [verification, setVerification] = useState(null);
  const [records, setRecords] = useState([]);
  const [sourceUrls, setSourceUrls] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [notice, setNotice] = useState(location.state?.message || '');
  const [error, setError] = useState('');
  const [activeKey, setActiveKey] = useState('details');

  const isNew = !id;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [listRes, settingsRes] = await Promise.all([productApi.list(), settingsApi.get()]);
        if (!active) return;
        setCategories(listRes.data.data?.categories || []);
        setWarrantyOptions([]);
        try {
          const warrantyRes = await warrantyApi.categories();
          if (active) setWarrantyOptions(warrantyRes.data.data?.categories || []);
        } catch {
          // Warranty options are optional; the form still allows manual entries.
        }
        if (id) {
          const productRes = await productApi.get(id);
          if (!active) return;
          const { product, category, warranty, verificationRecords } = productRes.data.data || {};
          const next = formFromProduct(product, category, warranty);
          setForm(next);
          setSourceUrls(product?.sourceUrls || []);
          setRecords(verificationRecords || []);
          setVerification(null);
          setNotice(product?.verificationNote || '');
        } else {
          setForm(emptyForm());
        }
        if (settingsRes.data?.data?.dealerLogo?.url) {
          // Logo is only relevant on the poster page; keep the form unaffected.
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (id || !location.state?.verification?.official) return;
    const verification = location.state.verification;
    setVerification(verification);
    applyOfficial(verification.official, verification);
    setNotice('Official values loaded from the verification page. Review conflicts and save.');
  }, [id, location.state]);

  const categoryName = useMemo(() => {
    return (categoryId) => {
      const id = typeof categoryId === 'object' ? categoryId?._id : categoryId;
      return categories.find((c) => c._id === id)?.name || '—';
    };
  }, [categories]);

  const set = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateArray = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  function applyOfficial(official, result) {
    setForm((prev) => ({
      ...prev,
      productCode: official.code || prev.productCode,
      name: official.name || prev.name,
      range: official.range || prev.range,
      finish: official.finish || prev.finish,
      description: official.description || prev.description,
      mrp: official.mrp ?? prev.mrp,
      dimensions: official.dimensions || prev.dimensions,
      compatibility: official.compatibility || prev.compatibility,
      material: official.material || prev.material,
      warrantyCategory: result?.warranty?.category || prev.warrantyCategory,
      warrantyProduct: result?.warranty?.product || prev.warrantyProduct,
      warrantyDurationYears: result?.warranty?.durationYears ?? prev.warrantyDurationYears,
      warrantyDurationText: result?.warranty?.durationText || prev.warrantyDurationText,
      warrantyStatus:
        result?.warranty?.status === 'verified' ? 'verified' : prev.warrantyStatus,
      verificationNote:
        `Official values applied ${new Date().toLocaleString()}` +
        (result?.status === 'verified' ? '' : ' (review conflicts before saving).'),
    }));
    setSourceUrls(result?.sourceUrls?.length ? result.sourceUrls : official.sourceUrls || []);
    setVerification((prev) => (result ? { ...result, applied: true } : prev));
    setNotice('Official values applied to the form. Review the fields and save when ready.');
  }

  function useVariant(variant) {
    setForm((prev) => ({
      ...prev,
      productCode: variant.code || prev.productCode,
      name: variant.name || prev.name,
      range: variant.range || prev.range,
      finish: variant.finish || prev.finish,
      description: variant.description || prev.description,
      mrp: variant.mrp ?? prev.mrp,
      dimensions: variant.dimensions || prev.dimensions,
      compatibility: variant.compatibility || prev.compatibility,
      material: variant.material || prev.material,
      status: 'verified',
      verificationNote: `Loaded from official variant ${variant.code} (${variant.sourceUrl})`,
    }));
    setSourceUrls(variant.sourceUrls?.length ? variant.sourceUrls : [{ label: 'Official Product Page', url: variant.sourceUrl }]);
    setVerification(null);
    setNotice('Official variant loaded into the form. Click Verify Official Product to attach the full field-level record.');
  }

  function applyWarrantyOption(option) {
    setForm((prev) => ({
      ...prev,
      warrantyCategory: option.category || '',
      warrantyProduct: option.product || '',
      warrantyDurationYears: option.years ?? '',
      warrantyDurationText: option.durationText || (option.years ? `${option.years} Years` : ''),
      warrantyStatus: 'verified',
      verificationNote: `Warranty applied from the official table: ${option.product} (${option.durationText})`,
    }));
    setNotice('Official warranty row applied.');
  }

  async function handleVerify() {
    setVerifying(true);
    setError('');
    try {
      const payload = {
        productCode: form.productCode,
        name: form.name,
        range: form.range,
        finish: form.finish,
        description: form.description,
        mrp: form.mrp,
        dimensions: form.dimensions,
        compatibility: form.compatibility,
        productType: form.productType,
      };
      const res = await productApi.verify(payload);
      setVerification(res.data.data);
      if (res.data.data?.official) {
        setSourceUrls(res.data.data.sourceUrls || []);
      }
      if (res.data.data?.status === 'not_found') {
        setNotice('No exact official page was found. Review the closest variants below.');
      } else if (res.data.data?.conflicts?.length) {
        setNotice('Official data found, but the pasted details conflict. Review the highlighted fields.');
      } else if (res.data.data?.status === 'verified') {
        setNotice('Official product page matched the entered details.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setVerifying(false);
    }
  }

  async function handleParse() {
    try {
      const res = await productApi.parse(form.pastedText);
      const data = res.data.data || {};
      setForm((prev) => ({
        ...prev,
        productCode: prev.productCode || data.productCode || '',
        name: prev.name || data.name || '',
        mrp: prev.mrp || (data.mrp !== null && data.mrp !== undefined ? String(data.mrp) : ''),
      }));
      setNotice('Pasted text parsed. Review the extracted fields before saving.');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleVerifyWarranty() {
    try {
      const res = await warrantyApi.verify({
        productCode: form.productCode,
        name: form.name,
        finish: form.finish,
        productType: form.productType,
      });
      const data = res.data.data;
      if (data?.status === 'verified') {
        setForm((prev) => ({
          ...prev,
          warrantyCategory: data.category || '',
          warrantyDurationYears: data.durationYears ?? '',
          warrantyDurationText: data.durationText || '',
          warrantyProduct: data.product || '',
          warrantyStatus: 'verified',
        }));
        setNotice(`Warranty applied: ${data.durationText} — ${data.product || data.category}`);
      } else if (data?.status === 'needs_review') {
        setNotice(data.message);
        if (data.options?.length) {
          setForm((prev) => ({ ...prev, warrantyStatus: 'needs_review' }));
        }
      } else {
        setNotice(data?.message || 'No warranty row matched.');
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.productCode.trim() || !form.name.trim()) {
      setError('Product code and name are required.');
      return;
    }
    if (form.status === 'verified' && !verification?.official) {
      const ok = window.confirm(
        'You are marking this product verified without a fresh official check. Continue?'
      );
      if (!ok) return;
    }

    const payload = {
      productCode: form.productCode.trim(),
      name: form.name.trim(),
      range: form.range.trim(),
      finish: form.finish.trim(),
      mrp: Number(form.mrp) || 0,
      mrpCurrency: form.mrpCurrency,
      inclusiveOfTaxes: form.inclusiveOfTaxes,
      category: form.category || null,
      productType: form.productType.trim(),
      material: form.material.trim(),
      dimensions: form.dimensions.trim(),
      compatibility: form.compatibility.trim(),
      workingPressure: form.workingPressure.trim(),
      waterTemperature: form.waterTemperature.trim(),
      flowType: form.flowType.trim(),
      flowRate: form.flowRate.trim(),
      specialTechnology: form.specialTechnology.trim(),
      cleaningSystem: form.cleaningSystem.trim(),
      installationRequirement: form.installationRequirement.trim(),
      description: form.description.trim(),
      features: form.features.filter((f) => f.heading?.trim()).map((f) => ({
        heading: f.heading.trim(),
        description: (f.description || '').trim(),
      })),
      warrantyCategory: form.warrantyCategory,
      warrantyProduct: form.warrantyProduct,
      warrantyDurationYears: Number(form.warrantyDurationYears) || 0,
      warrantyDurationText: form.warrantyDurationText,
      warrantyStatus: form.warrantyStatus,
      status: form.status,
      verificationNote: form.verificationNote,
      sourceUrls: sourceUrls.length
        ? sourceUrls
        : verification?.sourceUrls || [],
    };

    setSaving(true);
    try {
      if (isEdit) {
        await productApi.update(id, payload);
      } else {
        await productApi.create(payload);
      }
      navigate('/products', { state: { message: 'Product saved.' } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleGeneratePoster() {
    if (!form.productCode.trim() || !form.name.trim()) {
      setError('Add a product code and name before generating a poster.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      let productId = id;
      if (!productId) {
        const res = await productApi.create({
          productCode: form.productCode.trim(),
          name: form.name.trim(),
          range: form.range,
          finish: form.finish,
          mrp: Number(form.mrp) || 0,
          mrpCurrency: form.mrpCurrency,
          inclusiveOfTaxes: form.inclusiveOfTaxes,
          category: form.category || null,
          productType: form.productType,
          material: form.material,
          dimensions: form.dimensions,
          compatibility: form.compatibility,
          workingPressure: form.workingPressure,
          waterTemperature: form.waterTemperature,
          flowType: form.flowType,
          flowRate: form.flowRate,
          specialTechnology: form.specialTechnology,
          cleaningSystem: form.cleaningSystem,
          installationRequirement: form.installationRequirement,
          description: form.description,
          features: form.features.filter((f) => f.heading?.trim()).map((f) => ({
            heading: f.heading.trim(),
            description: (f.description || '').trim(),
          })),
          warrantyCategory: form.warrantyCategory,
          warrantyProduct: form.warrantyProduct,
          warrantyDurationYears: Number(form.warrantyDurationYears) || 0,
          warrantyDurationText: form.warrantyDurationText,
          warrantyStatus: form.warrantyStatus,
          status: form.status,
          verificationNote: form.verificationNote,
          sourceUrls: sourceUrls.length ? sourceUrls : verification?.sourceUrls || [],
        });
        productId = res.data.data._id;
      }
      navigate(`/poster?product=${productId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function refreshRecords() {
    if (!id) return;
    productApi
      .get(id)
      .then((res) => setRecords(res.data.data?.verificationRecords || []))
      .catch((err) => setError(err.message));
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" />
        <div className="text-muted mt-2">Loading product…</div>
      </div>
    );
  }

  const selectedWarrantyOption = warrantyOptions[Number(warrantyKey)];

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
        <div>
          <h1 className="h3 mb-1">{isNew ? 'Add new product' : 'Edit product'}</h1>
          <div className="text-muted small">
            {isNew ? 'Paste the Jaquar product text, verify it, then generate the poster.' : 'Edit the product details, run a fresh verification when needed, then generate the poster.'}
          </div>
        </div>
        <div className="d-flex gap-2">
          <Button variant="outline-dark" size="sm" onClick={() => navigate('/products')}>
            Back to library
          </Button>
          <Button variant="dark" size="sm" onClick={handleSubmit} disabled={saving}>
            {saving ? <Spinner size="sm" className="me-1" /> : <FiSave className="me-1" />}
            Save product
          </Button>
          <Button variant="outline-dark" size="sm" onClick={handleGeneratePoster} disabled={saving}>
            <FiImage className="me-1" /> Generate poster
          </Button>
        </div>
      </div>

      {notice && <Alert variant="info" dismissible onClose={() => setNotice('')}>{notice}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Row className="g-3">
        <Col xl={8}>
          <Card className="mb-3">
            <Card.Header><strong>Product input</strong></Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Paste product information from jaquar.com</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={5}
                  value={form.pastedText}
                  onChange={set('pastedText')}
                  placeholder={`Paste the product page text here…\nExample: Alive Maze Metal Hand Shower - Black Chrome\nCode: HSH-BCH-85537M\nMRP: ₹3,500`}
                />
                <div className="d-flex justify-content-between mt-1">
                  <Form.Text className="text-muted">
                    The parser extracts the code, name and MRP. Use “Verify Official Product” for the authoritative data.
                  </Form.Text>
                  <Button size="sm" variant="outline-dark" onClick={handleParse}>Parse pasted text</Button>
                </div>
              </Form.Group>

              <Accordion activeKey={activeKey} onSelect={(key) => setActiveKey(key || '')}>
                <Accordion.Item eventKey="details">
                  <Accordion.Header>Product details</Accordion.Header>
                  <Accordion.Body>
                    <Row className="g-2">
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Product code *</Form.Label>
                          <Form.Control value={form.productCode} onChange={set('productCode')} placeholder="HSH-BCH-85537M" />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Product name *</Form.Label>
                          <Form.Control value={form.name} onChange={set('name')} />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Category</Form.Label>
                          <Form.Select value={form.category} onChange={set('category')}>
                            <option value="">Select category</option>
                            {categories.map((category) => (
                              <option key={category._id} value={category._id}>{category.name}</option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Range</Form.Label>
                          <Form.Control value={form.range} onChange={set('range')} />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Finish</Form.Label>
                          <Form.Control value={form.finish} onChange={set('finish')} />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">MRP (INR)</Form.Label>
                          <Form.Control type="number" min="0" step="0.01" value={form.mrp} onChange={set('mrp')} />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Product type</Form.Label>
                          <Form.Control value={form.productType} onChange={set('productType')} placeholder="Hand Shower" />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Material</Form.Label>
                          <Form.Control value={form.material} onChange={set('material')} />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Dimensions</Form.Label>
                          <Form.Control value={form.dimensions} onChange={set('dimensions')} placeholder="63 × 95 mm" />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Compatibility</Form.Label>
                          <Form.Control value={form.compatibility} onChange={set('compatibility')} />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Working pressure</Form.Label>
                          <Form.Control value={form.workingPressure} onChange={set('workingPressure')} placeholder="1–3 bar" />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Water temperature</Form.Label>
                          <Form.Control value={form.waterTemperature} onChange={set('waterTemperature')} placeholder="5–65°C" />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Flow type</Form.Label>
                          <Form.Control value={form.flowType} onChange={set('flowType')} placeholder="Single Flow" />
                        </Form.Group>
                      </Col>
                      <Col md={8}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Flow rate</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={2}
                            value={form.flowRate}
                            onChange={set('flowRate')}
                            placeholder="0.5 Bar: 10.00 L/min; 1.0 Bar: 14.51 L/min"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Special technology</Form.Label>
                          <Form.Control value={form.specialTechnology} onChange={set('specialTechnology')} />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Cleaning system</Form.Label>
                          <Form.Control value={form.cleaningSystem} onChange={set('cleaningSystem')} />
                        </Form.Group>
                      </Col>
                      <Col md={12}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small fw-semibold">Installation requirement</Form.Label>
                          <Form.Control value={form.installationRequirement} onChange={set('installationRequirement')} />
                        </Form.Group>
                      </Col>
                      <Col md={12}>
                        <Form.Check
                          type="checkbox"
                          label="Inclusive of all taxes"
                          checked={form.inclusiveOfTaxes}
                          onChange={set('inclusiveOfTaxes')}
                          className="mb-2"
                        />
                      </Col>
                    </Row>
                  </Accordion.Body>
                </Accordion.Item>
                <Accordion.Item eventKey="features">
                  <Accordion.Header>Features</Accordion.Header>
                  <Accordion.Body>
                    <FeatureEditor features={form.features} onChange={updateArray('features')} />
                  </Accordion.Body>
                </Accordion.Item>
                <Accordion.Item eventKey="description">
                  <Accordion.Header>Description &amp; overview</Accordion.Header>
                  <Accordion.Body>
                    <Form.Group className="mb-2">
                      <Form.Label className="small fw-semibold">Description / product overview</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        value={form.description}
                        onChange={set('description')}
                        placeholder="Customer-friendly description used on the poster overview."
                      />
                      <Form.Text className="text-muted">
                        This is the only text used for the poster overview. Keep it factual and avoid sales claims.
                      </Form.Text>
                    </Form.Group>
                  </Accordion.Body>
                </Accordion.Item>
              </Accordion>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header><strong>Verification &amp; warranty</strong></Card.Header>
            <Card.Body>
              <div className="d-flex flex-column flex-md-row justify-content-between gap-2 mb-3">
                <div className="small text-muted">
                  Official lookup uses the product code and the details above. Conflicts are never overwritten silently.
                </div>
                <div className="d-flex gap-2">
                  <Button size="sm" variant="dark" onClick={handleVerify} disabled={verifying}>
                    {verifying ? <Spinner size="sm" className="me-1" /> : <FiCheck className="me-1" />}
                    Verify Official Product
                  </Button>
                  <Button size="sm" variant="outline-secondary" onClick={refreshRecords} disabled={!id}>
                    <FiRefreshCw />
                  </Button>
                </div>
              </div>

              <VerificationPanel
                result={verification}
                busy={verifying}
                onApply={(official) => applyOfficial(official, verification)}
                onUseVariant={useVariant}
                onWarrantyOption={applyWarrantyOption}
              />

              <hr className="my-3" />

              <Row className="g-2">
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-semibold">Warranty from official table</Form.Label>
                    <Form.Select value={warrantyKey} onChange={(e) => {
                      const key = e.target.value;
                      setWarrantyKey(key);
                      if (key !== '') {
                        const option = warrantyOptions[Number(key)];
                        if (option) applyWarrantyOption(option);
                      }
                    }}>
                      <option value="">Select a verified warranty row…</option>
                      {warrantyOptions.map((option, index) => (
                        <option key={`${option.category}-${option.product}-${index}`} value={index}>
                          {option.category} · {option.product} · {option.durationText}
                        </option>
                      ))}
                    </Form.Select>
                    <Form.Text className="text-muted">
                      Rows come from the official Jaquar warranty table. For a chrome mixer, check the options and choose the applicable row.
                    </Form.Text>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-semibold">Warranty category</Form.Label>
                    <Form.Control value={form.warrantyCategory} onChange={set('warrantyCategory')} />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-semibold">Warranty years</Form.Label>
                    <Form.Control type="number" min="0" value={form.warrantyDurationYears} onChange={set('warrantyDurationYears')} />
                  </Form.Group>
                </Col>
                <Col md={5}>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-semibold">Warranty component / row</Form.Label>
                    <Form.Control value={form.warrantyProduct} onChange={set('warrantyProduct')} />
                    <Form.Text className="text-muted">
                      The exact official table line matched to this product.
                    </Form.Text>
                  </Form.Group>
                </Col>
                <Col md={12}>
                  <div className="d-flex flex-column flex-md-row gap-2 align-items-md-end">
                    <Form.Group className="mb-2 flex-grow-1">
                      <Form.Label className="small fw-semibold">Warranty display text</Form.Label>
                      <Form.Control value={form.warrantyDurationText} onChange={set('warrantyDurationText')} placeholder="10 Years" />
                    </Form.Group>
                    <Form.Group className="mb-2">
                      <Form.Label className="small fw-semibold">Warranty status</Form.Label>
                      <Form.Select value={form.warrantyStatus} onChange={set('warrantyStatus')}>
                        <option value="verified">Verified</option>
                        <option value="unverified">Unverified</option>
                        <option value="unavailable">Not published</option>
                      </Form.Select>
                    </Form.Group>
                    <Button size="sm" variant="outline-dark" onClick={handleVerifyWarranty}>
                      Verify warranty for this product
                    </Button>
                  </div>
                </Col>
              </Row>

              <hr className="my-3" />

              <Row className="g-2">
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-semibold">Product status</Form.Label>
                    <Form.Select value={form.status} onChange={set('status')}>
                      <option value="draft">Draft</option>
                      <option value="verified">Verified</option>
                      <option value="partially_verified">Partially verified</option>
                      <option value="unverified">Unverified</option>
                    </Form.Select>
                    <Form.Text className="text-muted">
                      Verification status is a separate decision from manual edits. Never mark manual data as verified.
                    </Form.Text>
                  </Form.Group>
                </Col>
                <Col md={12}>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-semibold">Verification note</Form.Label>
                    <Form.Control as="textarea" rows={2} value={form.verificationNote} onChange={set('verificationNote')} />
                  </Form.Group>
                </Col>
              </Row>

              {sourceUrls.length > 0 && (
                <div className="mt-2">
                  <div className="small fw-semibold mb-1">Source URLs</div>
                  <ListGroup flush>
                    {sourceUrls.map((source, index) => (
                      <ListGroup.Item key={`${source.url}-${index}`} className="px-0 py-1">
                        <a href={source.url} target="_blank" rel="noreferrer" className="small text-break">
                          {source.label || 'Source'}: {source.url}
                        </a>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                </div>
              )}

              {isEdit && (
                <>
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <div className="fw-semibold small">Audit history</div>
                    <Button size="sm" variant="outline-secondary" onClick={refreshRecords}>
                      <FiRefreshCw className="me-1" /> Refresh
                    </Button>
                  </div>
                  <Table size="sm" responsive className="mt-2">
                    <thead>
                      <tr>
                        <th>Field</th>
                        <th>Status</th>
                        <th>Value</th>
                        <th>Source</th>
                        <th>Verified</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.length === 0 && (
                        <tr>
                          <td colSpan={5} className="text-muted text-center py-3">No verification records yet.</td>
                        </tr>
                      )}
                      {records.map((record) => (
                        <tr key={record._id}>
                          <td>{record.field}</td>
                          <td><StatusBadge status={record.status} /></td>
                          <td className="text-break small">{record.value || '—'}</td>
                          <td className="small text-break text-muted">{record.sourceUrl || '—'}</td>
                          <td className="small text-muted">{formatDate(record.verifiedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col xl={4}>
          <Card className="mb-3">
            <Card.Header><strong>Summary</strong></Card.Header>
            <Card.Body>
              <div className="small text-muted">Product code</div>
              <div className="fw-semibold mb-2">{form.productCode || '—'}</div>
              <div className="small text-muted">Name</div>
              <div className="fw-semibold mb-2">{form.name || '—'}</div>
              <div className="small text-muted">Category</div>
              <div className="mb-2">{categoryName(form.category)}</div>
              <div className="small text-muted">MRP</div>
              <div className="fw-semibold mb-2">{formatINR(form.mrp)}</div>
              <div className="small text-muted">Warranty</div>
              <div className="mb-2">
                {form.warrantyDurationText || 'Not set'}{' '}
                <StatusBadge status={form.warrantyStatus} />
              </div>
              <div className="small text-muted">Status</div>
              <StatusBadge status={form.status} />
            </Card.Body>
          </Card>

          <Card className="mb-3">
            <Card.Header><strong>Poster preview data</strong></Card.Header>
            <Card.Body className="small">
              <div className="mb-2">
                <FiImage className="me-1" />
                The poster shows the product name, range, code, finish, MRP, features, verified specifications,
                warranty and overview.
              </div>
              <div className="text-muted">
                Fields that are not verified are omitted or shown as “to be confirmed”. The dealer logo is managed in
                Application Settings.
              </div>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header><strong>Actions</strong></Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Button variant="dark" onClick={handleSubmit} disabled={saving}>
                  {saving ? <Spinner size="sm" className="me-1" /> : <FiSave className="me-1" />}
                  Save product
                </Button>
                <Button variant="outline-dark" onClick={handleGeneratePoster} disabled={saving}>
                  <FiImage className="me-1" /> Generate poster
                </Button>
                <Button variant="link" className="text-decoration-none" onClick={() => navigate('/products')}>
                  Back to library
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}