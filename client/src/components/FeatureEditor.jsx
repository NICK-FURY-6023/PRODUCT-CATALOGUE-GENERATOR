import { Button } from 'react-bootstrap';

export default function FeatureEditor({ features = [], onChange }) {
  const update = (index, field, value) => {
    const next = features.map((feature, i) => (i === index ? { ...feature, [field]: value } : feature));
    onChange(next);
  };

  const add = () => onChange([...features, { heading: '', description: '' }]);

  const remove = (index) => onChange(features.filter((_, i) => i !== index));

  return (
    <div className="feature-editor">
      {features.length === 0 && (
        <div className="text-muted small mb-2">No features yet. Add the selling points that appear on the poster.</div>
      )}
      {features.map((feature, index) => (
        <div className="feature-row" key={index}>
          <div className="row g-2 align-items-start">
            <div className="col-12 col-md-5">
              <Form.Control
                size="sm"
                placeholder="Feature heading"
                value={feature.heading}
                onChange={(e) => update(index, 'heading', e.target.value)}
              />
            </div>
            <div className="col-12 col-md-6">
              <Form.Control
                size="sm"
                placeholder="Short description"
                value={feature.description}
                onChange={(e) => update(index, 'description', e.target.value)}
              />
            </div>
            <div className="col-auto">
              <Button variant="outline-danger" size="sm" onClick={() => remove(index)} aria-label="Remove feature">
                ×
              </Button>
            </div>
          </div>
        </div>
      ))}
      <Button variant="outline-dark" size="sm" onClick={add} className="mt-2">
        + Add feature
      </Button>
    </div>
  );
}