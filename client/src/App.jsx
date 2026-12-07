import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Products from './pages/Products.jsx';
import ProductForm from './pages/ProductForm.jsx';
import Verification from './pages/Verification.jsx';
import Warranty from './pages/Warranty.jsx';
import PosterGenerator from './pages/PosterGenerator.jsx';
import ExportHistory from './pages/ExportHistory.jsx';
import Settings from './pages/Settings.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<ProductForm />} />
        <Route path="products/:id" element={<ProductForm />} />
        <Route path="verification" element={<Verification />} />
        <Route path="warranty" element={<Warranty />} />
        <Route path="poster" element={<PosterGenerator />} />
        <Route path="exports" element={<ExportHistory />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Dashboard />} />
      </Route>
    </Routes>
  );
}