# PROJECT: JAQUAR PRODUCT CATALOGUE & POSTER GENERATOR

Act as a Senior Full-Stack Engineer, React.js Developer, Node.js Backend Architect and UI/UX Designer.

Build a complete, production-ready Jaquar Product Catalogue Generator using React.js, Express.js, Node.js and Bootstrap.

The application must generate professional Jaquar product information posters using verified product information from the official Jaquar website.

## Getting Started (working app)

Prerequisites: Node.js 20+ and npm, plus a Supabase project (the free tier is enough).

1. Create a Supabase project.
2. Open the Supabase SQL Editor and run the whole file `server/supabase/schema.sql`.
3. Add the credentials to the project root `.env` (or `server/.env` when you run `cd server && npm start`):

```bash
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Use the service role key only on the server. The browser never talks to Supabase and must never receive this key. Leave `SUPABASE_URL` as the project URL, not the REST `/rest/v1` path.

From the project root:

```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
npm run dev
```

- API: http://localhost:5000
- Client: http://localhost:5173 (Vite proxies `/api` to the API)

The server auto-seeds the two sample products when the `products` table is empty. Set `SEED_DEMO=false` to disable this demo seed. `npm run seed` resets the demo data (it deletes posters, products, verification records, categories, warranties and the settings row) and re-inserts them; do not run it against real data.

Production build:

```bash
npm run build
cd server && npm start
```

Serve `client/dist` from a static host/reverse proxy and proxy `/api` to the Express server. The Vite dev server is the supported demo setup.

## Verification and data policy

- Official fields come from the Jaquar product page and the official warranty table; the poster shows the source URLs and verification date.
- Fields the selected official page does not publish (for example the first product's flow-rate table and the second product's working pressure/water temperature) are marked **Dealer-supplied, not published on the official page** on the poster. They are never presented as official.
- The warranty block shows the exact warranty row for the product's category; the mixer uses the "Faucets, other than Chrome finish" row rather than a generic 10-year claim.
- Manually edited values are not relabelled as official; the poster's verification status comes from the product record.
- The footer only shows Jaquar Product Assistance: 1800-120-332222. No WhatsApp numbers or email addresses are rendered.

## Working-app smoke test

- Dashboard lists both sample products (2 verified, 0 needs review).
- Poster Generator opens a live A4 preview and lets you generate a poster, download PDF/PNG, print, or generate a new poster.
- The server generates the PDF/PNG from the same template used by the preview.
- Logo upload/serve/delete works through `/api/logo/upload`, `/api/logo/:filename`, and `DELETE /api/logo/:filename`.
- Warranty verify returns the official row: 10 Years for the hand shower, 5 Years ("Faucets, other than Chrome finish") for the mixer.

# 1. TECHNOLOGY STACK

## Frontend
- React.js
- JavaScript (ES6+)
- Bootstrap 5
- React Bootstrap
- CSS3
- Axios
- React Router
- React Icons

## Backend
- Node.js
- Express.js
- Axios
- Cheerio for HTML parsing where appropriate
- Puppeteer for PDF generation
- Sharp for image processing

## Database
Use Supabase (PostgreSQL) with the Supabase JS client on the server. The server connects with the service role key; the browser never talks to the database.

Store:
- Product information
- Product specifications
- Product categories
- Warranty information
- Product history
- Generated poster configurations
- Uploaded dealer logo

Keep the application modular and maintainable.

# 2. APPLICATION OBJECTIVE

Build an automated Jaquar product information and poster generation platform.

I should be able to paste product information copied from the Jaquar website.

The system should:
1. Identify the product.
2. Extract the product code.
3. Search the official Jaquar website.
4. Verify product specifications.
5. Verify material and finish.
6. Verify compatibility.
7. Verify warranty.
8. Generate customer-friendly product descriptions.
9. Generate a professional product poster.
10. Allow PDF and PNG exports.

The application must support different Jaquar product categories.

# 3. DESIGN SYSTEM

Recreate the exact visual identity of the supplied Jaquar poster references.

## Header
- Authorised Jaquar Dealer logo at the top-left.
- Product name prominently displayed.
- Product range below the name.
- Product code and finish in a separate highlighted section.
- MRP prominently displayed.
- Show "Inclusive of all taxes" when applicable.

## Product Features
- Black-and-white icons.
- Bold feature headings.
- Short explanatory descriptions.
- Consistent spacing.
- Customer-friendly language.

## Technical Specifications
Display a structured specification table.

Possible fields:
- Product Type
- Product Range
- Product Code
- Material
- Finish
- Dimensions
- Compatibility
- Working Pressure
- Water Temperature
- Flow Type
- Flow Rate
- Special Technology

Only display relevant, verified fields.

## Warranty
- Prominent black warranty banner.
- Correct warranty category and duration.
- No invented warranty details.
- Never display the phrase "Against Manufacturing Defects".
- Do not assume that all product components share the same warranty.

## Product Overview
Write a professional customer-facing paragraph describing:
- Product functionality.
- Design.
- Finish.
- Features.
- Practical benefits.

Do not use:
- Customer Sales Pitch
- Sales-Ready Quick Pitch
- Salesman Instructions

## Footer
Display only:

Jaquar Product Assistance: 1800-120-332222

Do not display WhatsApp numbers or email addresses.

# 4. OFFICIAL INFORMATION VERIFICATION

Official source:

https://www.jaquar.com/

For every product, verify:

1. Exact product code.
2. Official product name.
3. Product range.
4. Official product description.
5. Material specifications.
6. Finish and coating.
7. Technical dimensions.
8. Compatibility.
9. Working pressure.
10. Flow rate.
11. Installation requirements.
12. Warranty category and duration.

Prioritize:
- Official Jaquar product pages.
- Official Jaquar technical datasheets.
- Official installation guides.
- Official warranty documentation.

STRICT RULES:

- Never invent specifications.
- Never assume material grades.
- Never transfer specifications from similar products.
- Never invent product compatibility.
- Never invent warranty periods.
- Never generate unsupported marketing claims.
- If information cannot be verified, omit it.
- Keep source URLs and verification timestamps for product records.
- Clearly distinguish verified, unverified and unavailable information.

# 5. PRODUCT INPUT DASHBOARD

Create a professional dashboard with Bootstrap 5.

Provide:

### Product Input
- Large textarea for pasted Jaquar product information.
- Product code input.
- Product category selector.
- Product name field.
- MRP field.
- Finish field.

### Logo Management
- Upload authorised Jaquar dealer logo.
- Preview logo.
- Save logo for future posters.
- Replace logo whenever required.

### Product Verification
- Verify Official Product button.
- Display official source links.
- Show extracted specifications.
- Show warranty information.
- Highlight conflicting product codes.
- Allow manual corrections with audit history.

### Product Editor
Allow editing:
- Product name.
- Features.
- Technical specifications.
- Product overview.
- MRP.
- Warranty display.

Do not allow manually entered information to be falsely labelled as officially verified.

# 6. POSTER GENERATION ENGINE

Create a reusable React component:

JaquarProductPoster.jsx

The component must accept structured product data as props.

It should automatically generate the same consistent poster design.

Requirements:
- A4 portrait layout.
- High-resolution output.
- Responsive preview.
- Black-and-white design.
- Teal Jaquar logo.
- Black rounded section headers.
- Dashed dividers.
- Technical specification tables.
- Feature icons.
- Warranty banner.
- Product overview.
- Customer-care footer.

No product photographs.

Only display the authorised dealer logo.

Automatically adjust section spacing and typography based on available product information.

Avoid text overflow and broken page layouts.

# 7. EXPORT SYSTEM

Implement:

- Download PDF
- Download PNG
- Print Poster
- Preview Poster
- Edit Poster
- Save Product
- Duplicate Product
- Generate New Poster

Use Puppeteer on the Express backend for accurate A4 PDF rendering.

Use Sharp or a reliable browser-based rendering solution for PNG exports.

Ensure the exported file matches the poster preview.

# 8. BACKEND API ARCHITECTURE

Create modular Express routes.

Suggested API:

POST /api/products/parse
POST /api/products/verify
POST /api/products
GET /api/products
GET /api/products/:id
PUT /api/products/:id
DELETE /api/products/:id

POST /api/warranty/verify
GET /api/warranty/categories

POST /api/posters/generate
POST /api/posters/export/pdf
POST /api/posters/export/png

POST /api/logo/upload
GET /api/settings
PUT /api/settings

Implement:
- Input validation.
- Error handling.
- Request timeouts.
- Logging.
- Secure file uploads.
- API rate limiting.
- Environment-based configuration.

# 9. DATABASE DESIGN

Create the Postgres tables in `server/supabase/schema.sql` for:
1. Products
2. Product categories
3. Warranties
4. Posters
5. Application settings
6. Verification records

The schema defines UUID primary keys, foreign keys, JSONB fields for arrays/snapshots, and `updated_at` triggers. The server reads and writes these tables through the Supabase JS client with the service role key.

Store source URLs, verification timestamps and field-level verification status.

Never overwrite verified official data silently with manually entered data.

# 10. PROJECT STRUCTURE

Use a clean monorepo structure:

jaquar-catalogue/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── styles/
│   │   └── App.jsx
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── utils/
│   │   └── app.js
│   ├── supabase/
│   │   └── schema.sql
│   └── package.json
│
├── uploads/
├── exports/
├── .env.example
├── package.json
└── README.md

# 11. UI/UX REQUIREMENTS

Create a professional dashboard with:

- Overview dashboard
- Add New Product
- Product Library
- Product Verification
- Warranty Database
- Poster Generator
- Export History
- Application Settings

Use Bootstrap 5 consistently.

The interface should be responsive and work on desktop, tablet and mobile.

# 12. SAMPLE PRODUCTS FOR TESTING

Use the following two products to test the complete application.

PRODUCT 1:
Name: Alive Maze Metal Hand Shower
Range: Maze Shower
Code: HSH-BCH-85537M
Finish: Black Chrome
MRP: ₹3,500
Head Size: 63 × 95 mm
Flow Type: Single Flow
Cleaning System: Rubit
Flow Rates:
0.5 Bar: 10.00 L/min
1.0 Bar: 14.51 L/min
2.0 Bar: 19.62 L/min
3.0 Bar: 22.88 L/min

PRODUCT 2:
Name: Thermostatic Shower Mixer - Graphite
Range: Vignette Prime
Code: VGP-GRF-81661NK
Finish: Graphite
MRP: ₹10,300
Description: Aquamax Exposed Part Kit of Thermostatic Shower Mixer
Compatibility: ALD-661N
Working Pressure: 1–3 bar
Required Temperature: 5–65°C

Verify warranty and all other applicable specifications against the official sources before publishing either product.

# 13. FINAL DELIVERABLE

Build a complete working application, not a static UI mockup.

Provide:
- Full React frontend.
- Full Express backend.
- Supabase (PostgreSQL) integration.
- Official Jaquar verification service.
- Warranty verification service.
- Poster generation engine.
- PDF and PNG exports.
- Dealer logo management.
- Two working sample products.
- Environment configuration.
- Installation instructions.
- README documentation.

Test all major workflows.

Do not use fake product information or fake verification results.

The final application should make it possible to generate consistent Jaquar product posters by simply pasting product information and clicking Generate Poster.
