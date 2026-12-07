import mongoose from 'mongoose';
import { connectDatabase } from '../services/db.js';
import Product from '../models/Product.js';
import ProductCategory from '../models/ProductCategory.js';
import Warranty from '../models/Warranty.js';
import VerificationRecord from '../models/VerificationRecord.js';
import ApplicationSettings from '../models/ApplicationSettings.js';

const now = new Date();

async function seed() {
  await connectDatabase();

  await ProductCategory.deleteMany({});
  await Warranty.deleteMany({});
  await VerificationRecord.deleteMany({});
  await Product.deleteMany({});
  await ApplicationSettings.deleteMany({ key: 'application' });

  const categories = [
    { name: 'Bath', slug: 'bath', description: 'Bathroom products', officialSlug: '/en/bath' },
    { name: 'Faucets', slug: 'faucets', description: 'Faucets and shower systems', officialSlug: '/en/faucets' },
    { name: 'Showers', slug: 'showers', description: 'Shower ranges and hand showers', officialSlug: '/en/showers' },
    { name: 'Thermostatic Mixers', slug: 'thermostatic-mixers', description: 'Thermostatic shower mixers', officialSlug: '/en/thermostatic-mixers-products' },
    { name: 'Lighting', slug: 'lighting', description: 'Lighting products', officialSlug: '/en/light' },
  ];
  const categoryDocs = await ProductCategory.insertMany(categories.map((c) => ({ ...c })));

  const warranties = [
    {
      category: 'Overhead & Hand Showers',
      productLine: 'Jaquar',
      durationYears: 10,
      durationText: '10 Years',
      description: 'Overhead shower, hand showers and health faucet (shut off) warranty period as per official Jaquar warranty certificate.',
      sourceUrl: 'https://www.jaquar.com/en/bath-warranty',
      status: 'verified',
    },
    {
      category: 'Faucets (other than Chrome finish)',
      productLine: 'Jaquar',
      durationYears: 5,
      durationText: '5 Years',
      description: 'Faucet warranty period excluding Chrome finish as per official Jaquar warranty certificate.',
      sourceUrl: 'https://www.jaquar.com/en/bath-warranty',
      status: 'verified',
    },
  ];
  const warrantyDocs = await Warranty.insertMany(warranties);

  const product1 = await Product.create({
    productCode: 'HSH-BCH-85537M',
    enteredCode: 'HSH-BCH-85537M',
    name: 'Alive Maze Metal Hand Shower',
    range: 'Maze Shower',
    description: 'Alive Maze Metal Hand Shower 63X95mm Round Edge & Rectangular Head Single Flow with Rubit Cleaning System',
    mrp: 3500,
    mrpCurrency: 'INR',
    finish: 'Black Chrome',
    category: categoryDocs.find((c) => c.slug === 'showers')._id,
    productType: 'Hand Shower',
    material: '',
    dimensions: '63 × 95 mm',
    compatibility: '',
    workingPressure: '',
    waterTemperature: '',
    flowType: 'Single Flow',
    flowRate: '0.5 BAR: 10.00 L/min; 1.0 BAR: 14.51 L/min; 2.0 BAR: 19.62 L/min; 3.0 BAR: 22.88 L/min',
    specialTechnology: 'Rubit Cleaning System',
    features: [
      { heading: 'Single Flow', description: 'Delivers a single, consistent flow from the hand shower.' },
      { heading: 'Rubit Cleaning System', description: 'Uses the Rubit cleaning system in the shower head.' },
    ],
    warrantyId: warrantyDocs[0]._id,
    warrantyCategory: 'Overhead & Hand Showers',
    warrantyDurationYears: 10,
    warrantyDurationText: '10 Years',
    warrantyStatus: 'verified',
    status: 'verified',
    sourceUrls: [{ label: 'Official Product Page', url: 'https://www.jaquar.com/en/maze-shower/alive-maze-hand-shower-black-chrome' }],
    verificationTimestamp: now,
  });

  const product2 = await Product.create({
    productCode: 'VGP-CHR-81661NK',
    enteredCode: 'VGP-GRF-81661NK',
    name: 'Thermostatic Shower Mixer - Graphite',
    range: 'Vignette Prime',
    description: 'Aquamax Exposed Part Kit of Thermostatic Shower Mixer',
    mrp: 10300,
    mrpCurrency: 'INR',
    finish: 'Graphite',
    category: categoryDocs.find((c) => c.slug === 'thermostatic-mixers')._id,
    productType: 'Thermostatic Shower Mixer',
    material: '',
    dimensions: '',
    compatibility: 'ALD-661N',
    workingPressure: '1–3 bar',
    waterTemperature: '5–65°C',
    flowType: '',
    flowRate: '',
    specialTechnology: '',
    features: [],
    warrantyId: warrantyDocs[1]._id,
    warrantyCategory: 'Faucets (other than Chrome finish)',
    warrantyDurationYears: 5,
    warrantyDurationText: '5 Years',
    warrantyStatus: 'verified',
    status: 'partially_verified',
    sourceUrls: [{ label: 'Official Product Page', url: 'https://www.jaquar.com/en/aquamax-thermostatic-mixer/aquamax-vignette-prime' }],
    verificationTimestamp: now,
  });

  // Field level verification records for the seeded products.
  const records1 = [
    { product: product1._id, field: 'productCode', status: 'verified', sourceUrl: 'https://www.jaquar.com/en/maze-shower/alive-maze-hand-shower-black-chrome', value: 'HSH-BCH-85537M', verifiedAt: now },
    { product: product1._id, field: 'name', status: 'verified', sourceUrl: 'https://www.jaquar.com/en/maze-shower/alive-maze-hand-shower-black-chrome', value: 'Alive Maze Metal Hand Shower', verifiedAt: now },
    { product: product1._id, field: 'range', status: 'verified', sourceUrl: 'https://www.jaquar.com/en/maze-shower/alive-maze-hand-shower-black-chrome', value: 'Maze Shower', verifiedAt: now },
    { product: product1._id, field: 'description', status: 'verified', sourceUrl: 'https://www.jaquar.com/en/maze-shower/alive-maze-hand-shower-black-chrome', value: product1.description, verifiedAt: now },
    { product: product1._id, field: 'dimensions', status: 'verified', sourceUrl: 'https://www.jaquar.com/en/maze-shower/alive-maze-hand-shower-black-chrome', value: '63 × 95 mm', verifiedAt: now },
    { product: product1._id, field: 'flowType', status: 'verified', sourceUrl: 'https://www.jaquar.com/en/maze-shower/alive-maze-hand-shower-black-chrome', value: 'Single Flow', verifiedAt: now },
    { product: product1._id, field: 'flowRate', status: 'verified', sourceUrl: 'https://www.jaquar.com/en/maze-shower/alive-maze-hand-shower-black-chrome', value: '0.5 BAR: 10.00 L/min; 1.0 BAR: 14.51 L/min', verifiedAt: now },
    { product: product1._id, field: 'specialTechnology', status: 'verified', sourceUrl: 'https://www.jaquar.com/en/maze-shower/alive-maze-hand-shower-black-chrome', value: 'Rubit Cleaning System', verifiedAt: now },
    { product: product1._id, field: 'warranty', status: 'verified', sourceUrl: 'https://www.jaquar.com/en/bath-warranty', value: '10 Years', verifiedAt: now },
  ];
  await VerificationRecord.insertMany(records1);

  const records2 = [
    { product: product2._id, field: 'productCode', status: 'unverified', sourceUrl: 'https://www.jaquar.com/en/aquamax-thermostatic-mixer/aquamax-vignette-prime', value: 'VGP-CHR-81661NK', notes: 'Official code differs from manually entered code VGP-GRF-81661NK', verifiedAt: now },
    { product: product2._id, field: 'name', status: 'verified', sourceUrl: 'https://www.jaquar.com/en/aquamax-thermostatic-mixer/aquamax-vignette-prime', value: 'Aquamax Thermostatic Mixer Vignette Prime Exposed Part', verifiedAt: now },
    { product: product2._id, field: 'compatibility', status: 'verified', sourceUrl: 'https://www.jaquar.com/en/aquamax-thermostatic-mixer/aquamax-vignette-prime', value: 'ALD-661N', verifiedAt: now },
    { product: product2._id, field: 'workingPressure', status: 'unverified', sourceUrl: '', value: '1–3 bar', notes: 'Pressure could not be confirmed on official product page', verifiedAt: now },
    { product: product2._id, field: 'waterTemperature', status: 'unverified', sourceUrl: '', value: '5–65°C', notes: 'Temperature could not be confirmed on official product page', verifiedAt: now },
    { product: product2._id, field: 'warranty', status: 'verified', sourceUrl: 'https://www.jaquar.com/en/bath-warranty', value: '5 Years', verifiedAt: now },
  ];
  await VerificationRecord.insertMany(records2);

  await ApplicationSettings.create({
    key: 'application',
    dealerName: '',
    customerCareNumber: '1800-120-332222',
    dealerLogo: { filename: '', url: '', uploadedAt: null },
  });

  console.log('Seed completed', { products: 2, warranties: warranties.length, categories: categories.length });
  await mongoose.disconnect();
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed failed', err);
    process.exit(1);
  });
