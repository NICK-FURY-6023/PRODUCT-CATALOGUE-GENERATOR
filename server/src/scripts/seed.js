import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import { resolve as pathResolve } from 'path';
import { connectDatabase } from '../services/db.js';
import Product from '../models/Product.js';
import ProductCategory from '../models/ProductCategory.js';
import Warranty from '../models/Warranty.js';
import VerificationRecord from '../models/VerificationRecord.js';
import ApplicationSettings from '../models/ApplicationSettings.js';
import Poster from '../models/Poster.js';

const WARRANTY_URL = 'https://www.jaquar.com/en/bath-warranty';
const P1_URL = 'https://www.jaquar.com/en/maze-shower/alive-maze-hand-shower-black-chrome';
const P2_URL =
  'https://www.jaquar.com/en/aquamax-thermostatic-mixer/aquamax-thermostatic-shower-mixer-graphite-3';

const PRODUCT_1 = {
  productCode: 'HSH-BCH-85537M',
  enteredCode: 'HSH-BCH-85537M',
  name: 'Alive Maze Metal Hand Shower - Black Chrome',
  range: 'Maze Shower',
  description:
    'Alive Maze Metal Hand Shower 63X95mm Round Edge & Rectangular Head Single Flow with Rubit Cleaning System',
  mrp: 3500,
  mrpCurrency: 'INR',
  inclusiveOfTaxes: true,
  finish: 'Black Chrome',
  productType: 'Hand Shower',
  material: 'Face Plate Stainless Steel & ABS Body',
  dimensions: '63 × 95 mm',
  compatibility: '',
  workingPressure: '',
  waterTemperature: '',
  flowType: 'Single Flow',
  flowRate: '0.5 Bar: 10.00 L/min; 1.0 Bar: 14.51 L/min; 2.0 Bar: 19.62 L/min; 3.0 Bar: 22.88 L/min',
  unverifiedFields: ['flowRate'],
  flowRates: [
    { pressure: '0.5 Bar', rate: '10.00 L/min', source: 'dealer' },
    { pressure: '1.0 Bar', rate: '14.51 L/min', source: 'dealer' },
    { pressure: '2.0 Bar', rate: '19.62 L/min', source: 'dealer' },
    { pressure: '3.0 Bar', rate: '22.88 L/min', source: 'dealer' },
  ],
  specialTechnology: 'Rubit Cleaning System',
  cleaningSystem: 'Rubit',
  features: [
    {
      heading: 'Single Flow',
      description: 'A single, consistent flow from the hand shower for everyday bathing.',
    },
    {
      heading: 'Rubit Cleaning System',
      description: 'The Rubit cleaning system helps clear the head nozzles during use.',
    },
    {
      heading: '63 × 95 mm Head',
      description: 'A rectangular-edge head with a round-corner design in a compact 63 × 95 mm size.',
    },
    {
      heading: 'Stainless Steel Face Plate',
      description: 'The face plate is stainless steel with an ABS body, finished in Black Chrome.',
    },
  ],
  warrantyCategory: 'Faucets',
  warrantyProduct: 'Over head shower , Hand showers ,Health Faucet ( Shut off)',
  warrantyDurationYears: 10,
  warrantyDurationText: '10 Years',
  warrantyStatus: 'verified',
  status: 'verified',
  verificationNote:
    'All published details verified on the official Black Chrome product page, including the 10 Year hand-shower warranty row. Flow rates were supplied in the pasted product information and are not published on that finish-specific page.',
  sourceUrls: [
    { label: 'Official Product Page', url: P1_URL },
    { label: 'Official Warranty Table', url: WARRANTY_URL },
  ],
  officialSnapshot: {
    code: 'HSH-BCH-85537M',
    name: 'Alive Maze Metal Hand Shower - Black Chrome',
    range: 'Maze Shower',
    description:
      'Alive Maze Metal Hand Shower 63X95mm Round Edge & Rectangular Head Single Flow with Rubit Cleaning System',
    mrp: 3500,
    dimensions: '63 × 95 mm',
    material: 'Face Plate Stainless Steel & ABS Body',
    finish: 'Black Chrome',
    sourceUrl: P1_URL,
  },
  verificationTimestamp: new Date(),
};

const PRODUCT_2 = {
  productCode: 'VGP-GRF-81661NK',
  enteredCode: 'VGP-GRF-81661NK',
  name: 'Thermostatic Shower Mixer - Graphite',
  range: 'Vignette Prime',
  description:
    'Aquamax Exposed Part Kit of Thermostatic Shower Mixer (Compatible with ALD-661N)',
  mrp: 10300,
  mrpCurrency: 'INR',
  inclusiveOfTaxes: true,
  finish: 'Graphite',
  productType: 'Thermostatic Shower Mixer',
  material: '',
  dimensions: '',
  compatibility: 'ALD-661N',
  workingPressure: '1–3 bar',
  waterTemperature: '5–65°C',
  unverifiedFields: ['workingPressure', 'waterTemperature'],
  flowType: '',
  flowRate: '',
  specialTechnology: '',
  cleaningSystem: '',
  features: [
    {
      heading: 'Exposed Part Kit',
      description: 'An exposed-part kit for the Aquamax thermostatic shower mixer system.',
    },
    {
      heading: 'Vignette Prime Range',
      description: 'Part of the Vignette Prime thermostatic mixer range.',
    },
    {
      heading: 'ALD-661N Compatibility',
      description: 'Listed in the pasted product information as compatible with the ALD-661N kit.',
    },
  ],
  warrantyCategory: 'Faucets',
  warrantyProduct: 'Faucets, other than Chrome finish',
  warrantyDurationYears: 5,
  warrantyDurationText: '5 Years',
  warrantyStatus: 'verified',
  status: 'verified',
  verificationNote:
    'Core details verified on the official graphite product page. Working pressure and water temperature were supplied in the pasted product information and are not published on that page.',
  sourceUrls: [
    { label: 'Official Product Page', url: P2_URL },
    { label: 'Official Warranty Table', url: WARRANTY_URL },
  ],
  officialSnapshot: {
    code: 'VGP-GRF-81661NK',
    name: 'Thermostatic Shower Mixer - Graphite',
    range: 'Vignette Prime',
    description: 'Aquamax Exposed Part Kit of Thermostatic Shower Mixer (Compatible with ALD-661N)',
    mrp: 10300,
    finish: 'Graphite',
    compatibility: 'ALD-661N',
    sourceUrl: P2_URL,
  },
  verificationTimestamp: new Date(),
};

async function seedDemoData() {
  await connectDatabase();

  await Promise.all([
    Product.deleteMany({}),
    ProductCategory.deleteMany({}),
    Warranty.deleteMany({}),
    VerificationRecord.deleteMany({}),
    Poster.deleteMany({}),
    ApplicationSettings.deleteMany({ key: 'application' }),
  ]);

  const categories = await ProductCategory.insertMany([
    { name: 'Bath', slug: 'bath', description: 'Bathroom products', officialSlug: '/en/bath' },
    { name: 'Faucets', slug: 'faucets', description: 'Faucets and shower systems', officialSlug: '/en/faucets' },
    { name: 'Showers', slug: 'showers', description: 'Shower ranges and hand showers', officialSlug: '/en/showers' },
    {
      name: 'Thermostatic Mixers',
      slug: 'thermostatic-mixers',
      description: 'Thermostatic shower mixers',
      officialSlug: '/en/thermostatic-mixers-products',
    },
    { name: 'Lighting', slug: 'lighting', description: 'Lighting products', officialSlug: '/en/light' },
  ]);

  const warranties = await Warranty.insertMany([
    {
      category: 'Faucets',
      productLine: 'Jaquar',
      durationYears: 10,
      durationText: '10',
      description:
        'Over head shower, Hand showers, Health Faucet (Shut off) — official Jaquar warranty table row.',
      sourceUrl: WARRANTY_URL,
      status: 'verified',
    },
    {
      category: 'Faucets',
      productLine: 'Jaquar',
      durationYears: 5,
      durationText: '5',
      description: 'Faucets, other than Chrome finish — official Jaquar warranty table row.',
      sourceUrl: WARRANTY_URL,
      status: 'verified',
    },
  ]);

  const product1 = await Product.create({
    ...PRODUCT_1,
    category: categories.find((c) => c.slug === 'showers')._id,
    warrantyId: warranties[0]._id,
  });

  const product2 = await Product.create({
    ...PRODUCT_2,
    category: categories.find((c) => c.slug === 'thermostatic-mixers')._id,
    warrantyId: warranties[1]._id,
  });

  const now = new Date();
  await VerificationRecord.insertMany([
    { product: product1._id, field: 'productCode', status: 'verified', value: 'HSH-BCH-85537M', sourceUrl: P1_URL, verifiedAt: now },
    { product: product1._id, field: 'name', status: 'verified', value: PRODUCT_1.name, sourceUrl: P1_URL, verifiedAt: now },
    { product: product1._id, field: 'range', status: 'verified', value: 'Maze Shower', sourceUrl: P1_URL, verifiedAt: now },
    { product: product1._id, field: 'description', status: 'verified', value: PRODUCT_1.description, sourceUrl: P1_URL, verifiedAt: now },
    { product: product1._id, field: 'mrp', status: 'verified', value: '3500', sourceUrl: P1_URL, verifiedAt: now },
    { product: product1._id, field: 'dimensions', status: 'verified', value: '63 × 95 mm', sourceUrl: P1_URL, verifiedAt: now },
    { product: product1._id, field: 'material', status: 'unverified', value: PRODUCT_1.material, sourceUrl: P1_URL, notes: 'Dealer-supplied; the selected official page does not publish a separate material field.', verifiedAt: now },
    { product: product1._id, field: 'finish', status: 'verified', value: 'Black Chrome', sourceUrl: P1_URL, verifiedAt: now },
    { product: product1._id, field: 'flowRate', status: 'unverified', value: PRODUCT_1.flowRate, sourceUrl: P1_URL, notes: 'Dealer-supplied flow data; not published on the selected finish page.', verifiedAt: now },
    { product: product1._id, field: 'warranty', status: 'verified', value: '10 Years', sourceUrl: WARRANTY_URL, verifiedAt: now },
    { product: product2._id, field: 'productCode', status: 'verified', value: 'VGP-GRF-81661NK', sourceUrl: P2_URL, verifiedAt: now },
    { product: product2._id, field: 'name', status: 'verified', value: 'Thermostatic Shower Mixer - Graphite', sourceUrl: P2_URL, verifiedAt: now },
    { product: product2._id, field: 'range', status: 'verified', value: 'Vignette Prime', sourceUrl: P2_URL, verifiedAt: now },
    { product: product2._id, field: 'description', status: 'verified', value: 'Aquamax Exposed Part Kit of Thermostatic Shower Mixer (Compatible with ALD-661N)', sourceUrl: P2_URL, verifiedAt: now },
    { product: product2._id, field: 'mrp', status: 'verified', value: '10300', sourceUrl: P2_URL, verifiedAt: now },
    { product: product2._id, field: 'finish', status: 'verified', value: 'Graphite', sourceUrl: P2_URL, verifiedAt: now },
    { product: product2._id, field: 'compatibility', status: 'verified', value: 'ALD-661N', sourceUrl: P2_URL, verifiedAt: now },
    { product: product2._id, field: 'workingPressure', status: 'unverified', value: '1–3 bar', sourceUrl: P2_URL, notes: 'Dealer-supplied; not published on the official page.', verifiedAt: now },
    { product: product2._id, field: 'waterTemperature', status: 'unverified', value: '5–65°C', sourceUrl: P2_URL, notes: 'Dealer-supplied; not published on the official page.', verifiedAt: now },
    { product: product2._id, field: 'warranty', status: 'verified', value: '5 Years', sourceUrl: WARRANTY_URL, verifiedAt: now },
  ]);

  await ApplicationSettings.create({
    key: 'application',
    dealerName: '',
    customerCareNumber: '1800-120-332222',
    dealerLogo: { filename: '', url: '', uploadedAt: null },
  });

  return { products: 2, warranties: warranties.length, categories: categories.length };
}

const isDirectRun =
  process.argv[1] && pathResolve(process.argv[1]) === fileURLToPath(import.meta.url);

async function main() {
  const result = await seedDemoData();
  console.log('Seed completed', result);
  await mongoose.disconnect();
  process.exit(0);
}

if (isDirectRun) {
  main().catch((err) => {
    console.error('Seed failed', err);
    process.exit(1);
  });
}

export { seedDemoData };
export default seedDemoData;