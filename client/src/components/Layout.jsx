import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Navbar, Nav, Container, Badge, Button } from 'react-bootstrap';
import {
  FiGrid,
  FiBox,
  FiShield,
  FiPackage,
  FiImage,
  FiFileText,
  FiSettings,
  FiPlus,
} from 'react-icons/fi';
import { settingsApi } from '../services/api.js';
import { formatDate } from '../utils/format.js';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/products', label: 'Product Library', icon: FiBox },
  { to: '/verification', label: 'Verification', icon: FiShield },
  { to: '/warranty', label: 'Warranty Database', icon: FiPackage },
  { to: '/poster', label: 'Poster Generator', icon: FiImage },
  { to: '/exports', label: 'Export History', icon: FiFileText },
  { to: '/settings', label: 'Application Settings', icon: FiSettings },
];

function NavContent({ onNavigate }) {
  return (
    <Nav className="flex-column gap-1 app-nav">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) => `app-nav-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </Nav>
  );
}

export default function Layout() {
  const location = useLocation();
  const [settings, setSettings] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    settingsApi
      .get()
      .then((res) => {
        if (active) setSettings(res.data.data);
      })
      .catch(() => {
        if (active) setSettings({});
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const title =
    location.pathname === '/'
      ? 'Overview'
      : NAV_ITEMS.find((item) => location.pathname.startsWith(item.to))?.label || 'Dashboard';

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="app-brand">
          <div className="app-brand-mark">JQ</div>
          <div>
            <div className="app-brand-name">Jaquar Catalogue</div>
            <div className="app-brand-sub">Poster Studio</div>
          </div>
        </div>

        {settings?.dealerLogo?.url ? (
          <img className="app-dealer-logo" src={settings.dealerLogo.url} alt="Dealer logo" />
        ) : (
          <div className="app-dealer-placeholder">Authorised<br />Dealer</div>
        )}

        <div className="app-sidebar-nav">
          <NavContent />
        </div>

        <div className="app-sidebar-footer">
          <div className="app-footer-note">Official product data verified from jaquar.com</div>
          <div className="app-footer-meta">
            {settings?.customerCareNumber ? `Assistance: ${settings.customerCareNumber}` : 'Assistance: 1800-120-332222'}
          </div>
          <div className="app-footer-meta">{formatDate(new Date().toISOString())}</div>
        </div>
      </aside>

      <div className="app-main">
        <Navbar className="app-topbar d-lg-none" expand="false">
          <Container fluid>
            <Navbar.Brand className="app-mobile-brand" href="/">
              <span className="app-brand-mark app-brand-mark--small">JQ</span>
              <span>Jaquar Catalogue</span>
            </Navbar.Brand>
            <Button
              variant="outline-light"
              size="sm"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation"
            >
              ☰
            </Button>
          </Container>
        </Navbar>

        {mobileOpen && (
          <div className="mobile-nav d-lg-none">
            <Container fluid>
              <NavContent onNavigate={() => setMobileOpen(false)} />
            </Container>
          </div>
        )}

        <header className="app-topbar-desktop">
          <div>
            <div className="app-page-title">{title}</div>
            <div className="app-page-sub">
              <Badge bg="success" pill className="app-live-dot">
                API online
              </Badge>{' '}
              Official verification · A4 poster export
            </div>
          </div>
          <div className="d-flex gap-2">
            <Button as={Link} to="/products/new" variant="dark" size="sm">
              <FiPlus className="me-1" /> New product
            </Button>
            <Button as={Link} to="/poster" variant="outline-dark" size="sm">
              Generate poster
            </Button>
          </div>
        </header>

        <main className="app-content">
          <Outlet />
        </main>

        <footer className="app-footer">
          <span>Jaquar Product Assistance: 1800-120-332222</span>
          <span className="app-footer-right">Dealer catalogue workspace</span>
        </footer>
      </div>
    </div>
  );
}