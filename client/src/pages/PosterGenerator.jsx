import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Card, Col, Row, Form, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import {
  FiImage,
  FiDownload,
  FiPrinter,
  FiEdit2,
  FiCopy,
  FiRefreshCw,
  FiExternalLink,
} from 'react-icons/fi';
import { productApi, posterApi, settingsApi } from '../services/api.js';
import JaquarProductPoster, { buildPosterConfig, buildPosterHtml } from '../poster/JaquarProductPoster.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatDate, formatINR } from '../utils/format.js';

const downloadFile = (url, filename) => {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename || 'jaquar-poster.pdf';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
};

export default function PosterGenerator() {
  const [searchParams] = useSearchParams();
  const requestedProduct = searchParams.get('product') || '';
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState(requestedProduct);
  const [product, setProduct] = useState(null);
  const [settings, setSettings] = useState({});
  const [posterId, setPosterId] = useState('');
  const [poster, setPoster] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function refreshProducts() {
    try {
      const res = await productApi.list();
      setProducts(res.data.data?.products || []);
      setNotice('Product list refreshed.');
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [productsRes, settingsRes] = await Promise.all([productApi.list(), settingsApi.get()]);
        if (!active) return;
        const payload = productsRes.data.data || {};
        setProducts(payload.products || []);
        setSettings(settingsRes.data.data || {});
        const initial = requestedProduct || payload.products?.[0]?._id || '';
        setProductId(initial);
        if (!initial && payload.products?.length) {
          setNotice('No product selected. Choose one from the dropdown to generate its poster.');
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
  }, [requestedProduct]);

  useEffect(() => {
    let active = true;
    if (!productId) {
      setProduct(null);
      return undefined;
    }
    (async () => {
      try {
        const res = await productApi.get(productId);
        if (!active) return;
        setProduct(res.data.data?.product || res.data.data);
      } catch (err) {
        if (active) setError(err.message);
      }
    })();
    return () => {
      active = false;
    };
  }, [productId]);

  const logoUrl = settings?.dealerLogo?.url || '';
  const posterConfig = useMemo(
    () => (product ? buildPosterConfig(product, settings) : null),
    [product, settings]
  );

  const ensurePoster = useCallback(async () => {
    if (posterId) return posterId;
    if (!productId) throw new Error('Select a product before generating a poster.');
    const res = await posterApi.generate(productId);
    const created = res.data.data;
    setPoster(created);
    setPosterId(created._id);
    setNotice(`Poster generated: ${created.fileName || 'A4 PDF'}.`);
    return created._id;
  }, [posterId, productId]);

  async function handleExport(format) {
    setBusy(format);
    setError('');
    try {
      const id = await ensurePoster();
      const res = format === 'pdf' ? await posterApi.exportPdf(id) : await posterApi.exportPng(id);
      const data = res.data.data || {};
      downloadFile(data.url, data.filename || `jaquar-${format}.${format}`);
      setNotice(`${format.toUpperCase()} download started.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  }

  async function handleGenerateNew() {
    setBusy('new');
    setError('');
    try {
      const res = await posterApi.generate(productId);
      const created = res.data.data;
      setPoster(created);
      setPosterId(created._id);
      const pdf = await posterApi.exportPdf(created._id);
      const png = await posterApi.exportPng(created._id);
      downloadFile(pdf.data.data.url, pdf.data.data.filename || 'jaquar-poster.pdf');
      downloadFile(png.data.data.url, png.data.data.filename || 'jaquar-poster.png');
      setNotice('New poster generated. PDF and PNG downloads started.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  }

  function handlePrint() {
    if (!posterConfig) return;
    const html = buildPosterHtml(posterConfig, logoUrl);
    const win = window.open('', '_blank', 'width=850,height=1200');
    if (!win) {
      setError('Allow pop-ups to print the poster.');
      return;
    }
    win.document.write(
      `<!doctype html><html><head><title>Jaquar product poster</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        html, body { margin: 0; padding: 0; background: #fff; }
        body { display: flex; justify-content: center; }
      </style></head><body>${html}</body></html>`
    );
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 500);
  }

  async function handleDuplicate() {
    setBusy('duplicate');
    try {
      const res = await productApi.duplicate(productId);
      setNotice(`Duplicate created: ${res.data.data.productCode}. The new poster uses the duplicate product.`);
      setProductId(res.data.data._id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" />
        <div className="text-muted mt-2">Loading poster…</div>
      </div>
    );
  }

  return (
    <>
      <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-2 mb-3">
        <div>
          <h1 className="h3 mb-1">Poster generator</h1>
          <div className="text-muted small">
            A4 portrait · verified specifications · official warranty row · dealer logo
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Form.Select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            style={{ minWidth: 260 }}
            aria-label="Select product"
          >
            {products.length === 0 && <option value="">No products</option>}
            {products.map((item) => (
              <option key={item._id} value={item._id}>
                {item.productCode} · {item.name}
              </option>
            ))}
          </Form.Select>
          <Button variant="outline-secondary" onClick={refreshProducts} disabled={busy === 'refresh'}>
            <FiRefreshCw className="me-1" /> Refresh
          </Button>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {notice && <Alert variant="success" dismissible onClose={() => setNotice('')}>{notice}</Alert>}

      {!product ? (
        <Card>
          <Card.Body className="text-center py-5 text-muted">
            Select a product to preview its poster.
          </Card.Body>
        </Card>
      ) : (
        <>
          <Card className="mb-3">
            <Card.Body className="d-flex flex-column flex-xl-row justify-content-between align-items-xl-center gap-2">
              <div>
                <div className="d-flex flex-wrap align-items-center gap-2">
                  <strong className="h5 mb-0">{product.name}</strong>
                  <StatusBadge status={product.status} />
                </div>
                <div className="small text-muted">
                  <code>{product.productCode}</code> · {product.range || '—'} · {product.finish || '—'} ·{' '}
                  {formatINR(product.mrp)}
                  {product.warrantyDurationText ? ` · ${product.warrantyDurationText} warranty` : ''}
                </div>
              </div>
              <div className="d-flex flex-wrap gap-2">
                <Button as={Link} to={`/products/${product._id}`} variant="outline-dark" size="sm">
                  <FiEdit2 className="me-1" /> Edit product
                </Button>
                <Button variant="outline-secondary" size="sm" onClick={handleDuplicate} disabled={busy === 'duplicate'}>
                  <FiCopy className="me-1" /> Duplicate
                </Button>
                <Button variant="dark" size="sm" onClick={handleGenerateNew} disabled={Boolean(busy)}>
                  {busy === 'new' ? <Spinner size="sm" className="me-1" /> : <FiRefreshCw className="me-1" />}
                  Generate new poster
                </Button>
              </div>
            </Card.Body>
          </Card>

          <Row className="g-3">
            <Col xl={9}>
              <Card>
                <Card.Header className="d-flex justify-content-between align-items-center">
                  <strong>Live preview</strong>
                  <div className="d-flex gap-2">
                    <Button
                      size="sm"
                      variant="dark"
                      onClick={() => handleExport('pdf')}
                      disabled={Boolean(busy)}
                    >
                      {busy === 'pdf' ? <Spinner size="sm" className="me-1" /> : <FiDownload className="me-1" />}
                      Download PDF
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-dark"
                      onClick={() => handleExport('png')}
                      disabled={Boolean(busy)}
                    >
                      {busy === 'png' ? <Spinner size="sm" className="me-1" /> : <FiDownload className="me-1" />}
                      Download PNG
                    </Button>
                    <Button size="sm" variant="outline-secondary" onClick={handlePrint} disabled={Boolean(busy)}>
                      <FiPrinter className="me-1" /> Print
                    </Button>
                  </div>
                </Card.Header>
                <Card.Body className="bg-light d-flex justify-content-center p-3">
                  <JaquarProductPoster product={product} settings={settings} logoUrl={logoUrl} />
                </Card.Body>
              </Card>
            </Col>

            <Col xl={3}>
              <Card className="mb-3">
                <Card.Header><strong>Poster data</strong></Card.Header>
                <Card.Body className="small">
                  <div className="mb-2">
                    <div className="text-muted">Status</div>
                    <div><StatusBadge status={product.status} /></div>
                  </div>
                  <div className="mb-2">
                    <div className="text-muted">Warranty</div>
                    <div>
                      {product.warrantyDurationText || 'Not published'}{' '}
                      {product.warrantyStatus && <Badge bg="secondary" className="ms-1">{product.warrantyStatus}</Badge>}
                    </div>
                  </div>
                  <div className="mb-2">
                    <div className="text-muted">Verification</div>
                    <div>{formatDate(product.updatedAt)}</div>
                  </div>
                  <div>
                    <div className="text-muted">Poster record</div>
                    <div>{posterId ? <Badge bg="success">Saved</Badge> : <Badge bg="warning">Not generated</Badge>}</div>
                  </div>
                </Card.Body>
              </Card>

              <Card className="mb-3">
                <Card.Header><strong>Export</strong></Card.Header>
                <Card.Body>
                  <div className="d-grid gap-2">
                    <Button size="sm" variant="dark" onClick={() => handleExport('pdf')} disabled={Boolean(busy)}>
                      <FiDownload className="me-1" /> Download PDF (A4)
                    </Button>
                    <Button size="sm" variant="outline-dark" onClick={() => handleExport('png')} disabled={Boolean(busy)}>
                      <FiDownload className="me-1" /> Download PNG (high resolution)
                    </Button>
                    <Button size="sm" variant="outline-secondary" onClick={handlePrint} disabled={Boolean(busy)}>
                      <FiPrinter className="me-1" /> Print poster
                    </Button>
                    <Button size="sm" variant="outline-secondary" onClick={handleGenerateNew} disabled={Boolean(busy)}>
                      <FiRefreshCw className="me-1" /> Generate new poster
                    </Button>
                    {posterId && (
                      <Button size="sm" variant="outline-secondary" as={Link} to={`/products/${productId}`}>
                      <FiExternalLink /> View product
                    </Button>
                    )}
                  </div>
                  <div className="text-muted small mt-2">
                    PDF and PNG are rendered from the same template as the preview. The poster is saved in export history.
                  </div>
                </Card.Body>
              </Card>

              <Card>
                <Card.Header><strong>Design rules</strong></Card.Header>
                <Card.Body className="small">
                  <ul className="mb-0">
                    <li>Black-and-white features, black section headers, teal accent.</li>
                    <li>MRP shown with “Inclusive of all taxes” when applicable.</li>
                    <li>Only the authorised dealer logo is used.</li>
                    <li>No WhatsApp numbers or email addresses.</li>
                    <li>Unverified or unavailable fields are omitted, never invented.</li>
                  </ul>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </>
  );
}