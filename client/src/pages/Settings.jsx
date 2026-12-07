import { useEffect, useState } from 'react';
import { Card, Col, Row, Form, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import { FiSave, FiExternalLink, FiLock } from 'react-icons/fi';
import { settingsApi } from '../services/api.js';
import LogoManager from '../components/LogoManager.jsx';
import { formatDate } from '../utils/format.js';

const OFFICIAL_CARE_NUMBER = '1800-120-332222';

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [dealerName, setDealerName] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    settingsApi
      .get()
      .then((res) => {
        if (!active) return;
        const data = res.data.data || {};
        setSettings(data);
        setDealerName(data.dealerName || '');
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

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const res = await settingsApi.update({ dealerName });
      setSettings(res.data.data);
      setNotice('Application settings saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" />
        <div className="text-muted mt-2">Loading settings…</div>
      </div>
    );
  }

  const careNumber = settings?.customerCareNumber || OFFICIAL_CARE_NUMBER;

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
        <div>
          <h1 className="h3 mb-1">Application settings</h1>
          <div className="text-muted small">Dealer identity, authorised logo and the only customer care line shown on posters.</div>
        </div>
        <Badge bg="success">Configured</Badge>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {notice && <Alert variant="success" dismissible onClose={() => setNotice('')}>{notice}</Alert>}

      <Row className="g-3">
        <Col xl={7}>
          <Card className="mb-3">
            <Card.Header><strong>Dealer identity</strong></Card.Header>
            <Card.Body>
              <Form onSubmit={handleSave}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Dealer / authorisation name</Form.Label>
                  <Form.Control
                    value={dealerName}
                    onChange={(e) => setDealerName(e.target.value)}
                    placeholder="Authorised Jaquar Dealer"
                    maxLength={120}
                  />
                  <Form.Text className="text-muted">
                    Shown at the top-left of the poster. Leave blank to use the generic “Dealer Logo” placeholder.
                  </Form.Text>
                </Form.Group>
                <Button type="submit" variant="dark" size="sm" disabled={saving}>
                  {saving ? <Spinner size="sm" className="me-1" /> : <FiSave className="me-1" />}
                  Save settings
                </Button>
              </Form>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header><strong>Customer care footer</strong></Card.Header>
            <Card.Body>
              <div className="p-3 border bg-light mb-2">
                <div className="small text-muted">Footer shown on every poster</div>
                <div className="fw-semibold">Jaquar Product Assistance: {OFFICIAL_CARE_NUMBER}</div>
              </div>
              <div className="d-flex align-items-start gap-2 text-muted small">
                <FiLock className="mt-1" />
                <div>
                  This line is fixed by the poster template. WhatsApp numbers and email addresses are never printed.
                  The official support number is the only customer contact shown.
                </div>
              </div>
              <div className="mt-2 small text-muted">
                Stored value: <code>{careNumber}</code>
                {settings?.updatedAt && <> · updated {formatDate(settings.updatedAt)}</>}
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={5}>
          <Card className="mb-3">
            <Card.Header><strong>Authorised dealer logo</strong></Card.Header>
            <Card.Body>
              <LogoManager
                logo={settings?.dealerLogo}
                onUpdated={(logo) => setSettings((prev) => ({ ...prev, dealerLogo: logo }))}
              />
            </Card.Body>
          </Card>

          <Card>
            <Card.Header><strong>Official sources</strong></Card.Header>
            <Card.Body className="small">
              <ul className="mb-0">
                <li>
                  <a href="https://www.jaquar.com/" target="_blank" rel="noreferrer">
                    Jaquar official website <FiExternalLink />
                  </a>
                </li>
                <li>
                  <a href="https://www.jaquar.com/en/bath-warranty" target="_blank" rel="noreferrer">
                    Official warranty table <FiExternalLink />
                  </a>
                </li>
              </ul>
              <div className="text-muted mt-2">
                Product pages and the warranty table are fetched live (with a short cache). Verification records keep
                the source URL and timestamp for every checked field.
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}