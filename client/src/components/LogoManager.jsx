import { useState } from 'react';
import { Button, Form, Image, Alert } from 'react-bootstrap';
import { logoApi } from '../services/api.js';
import { formatDate } from '../utils/format.js';

export default function LogoManager({ logo, onUpdated }) {
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const preview = logo?.url || '';

  async function handleUpload() {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp'].includes(file.type)) {
      setMessage('Please choose a PNG, JPG, SVG or WebP logo.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const res = await logoApi.upload(file);
      onUpdated?.({
        filename: res.data.data.filename,
        url: res.data.data.url,
        uploadedAt: new Date().toISOString(),
      });
      setFile(null);
      setMessage('Dealer logo updated. Posters generated after this point will use the new logo.');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove() {
    if (!logo?.filename) return;
    try {
      await logoApi.remove(logo.filename);
      onUpdated?.({ filename: '', url: '', uploadedAt: null });
      setMessage('Dealer logo removed.');
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="logo-manager">
      <div className="logo-preview">
        {preview ? (
          <Image src={preview} alt="Dealer logo" rounded />
        ) : (
          <div className="logo-empty">
            <div className="logo-empty-mark">DL</div>
            <div>No dealer logo uploaded yet</div>
            <small>Posters will show a placeholder until you upload the authorised logo.</small>
          </div>
        )}
      </div>
      <div className="logo-actions">
        <Form.Group controlId="logoUpload" className="mb-2">
          <Form.Label className="fw-semibold">Upload / replace logo</Form.Label>
          <Form.Control type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} disabled={saving} />
          <Form.Text className="text-muted">PNG, JPG, SVG or WebP. Maximum 2 MB.</Form.Text>
        </Form.Group>
        <div className="d-flex gap-2">
          <Button variant="dark" size="sm" onClick={handleUpload} disabled={saving || !file}>
            {saving ? 'Uploading…' : 'Save logo'}
          </Button>
          <Button variant="outline-secondary" size="sm" onClick={handleRemove} disabled={!logo?.filename || saving}>
            Remove
          </Button>
        </div>
        {logo?.uploadedAt && (
          <div className="text-muted small mt-2">Last uploaded {formatDate(logo.uploadedAt)}</div>
        )}
        {message && <Alert className="mt-2 mb-0 py-2 small" variant="success">{message}</Alert>}
      </div>
    </div>
  );
}