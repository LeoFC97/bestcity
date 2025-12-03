# BestCity - AI Coding Agent Instructions

## Project Overview

BestCity is a modern real estate investment platform that combines traditional property investing with cryptocurrency payments. The architecture consists of a React frontend with Vite, Express.js backend, MongoDB database, and integrates blockchain/Web3 capabilities for crypto transactions.

**Core Tech Stack:**
- Frontend: React 18 + Vite + Tailwind CSS + Three.js for 3D visualizations
- Backend: Express.js + MongoDB (Mongoose) + Cloudinary for media
- Authentication: JWT with role-based access (user/admin)
- Payments: Paytm integration + Web3 wallet connections
- Development: Concurrent frontend/backend with `npm run dev`

## Critical Architecture Patterns

### 1. Dual Development Server Setup
```bash
npm run dev  # Runs both servers concurrently
# Frontend: Vite dev server on port 3000
# Backend: Express server on port 4000
```
The project uses `concurrently` to run both servers. Never run them separately unless debugging specific issues.

### 2. Model Architecture (Multiple Schemas Per Entity)
The backend has **dual model patterns** for some entities:
- `server/models/User.js` vs `server/models/userModel.js` 
- `server/models/Product.js` vs `server/models/productModel.js`
- `server/models/Order.js` vs `server/models/orderModel.js`

**Rule:** Use the non-suffixed versions (`User.js`, `Product.js`) for the main application. The `*Model.js` files appear to be legacy or alternative implementations.

### 3. API Route Structure
```javascript
// All routes prefixed with /api/v1
app.use('/api/v1', user);      // server/routes/userRoute.js
app.use('/api/v1', product);   // server/routes/productRoute.js  
app.use('/api/v1', order);     // server/routes/orderRoute.js
app.use('/api/v1', payment);   // server/routes/paymentRoute.js
```

### 4. Authentication Middleware Chain
```javascript
// Standard pattern for protected routes
router.route('/admin/products')
  .get(isAuthenticatedUser, authorizeRoles("admin"), getAdminProducts);
```
Always use this middleware order: `isAuthenticatedUser` first, then `authorizeRoles()` for role checks.

## Component Architecture Patterns

### 1. Layout Structure
```
src/components/layout/
  ├── Navbar.jsx       # Main navigation with mobile responsive
  └── Footer.jsx       # Site-wide footer

src/pages/             # Route components
  ├── Home.jsx         # Landing page with crypto features
  ├── Properties.jsx   # Property listings with filters
  ├── PropertyDetail.jsx # Individual property details  
  ├── Property3D.jsx   # Three.js property visualization
  └── [other pages]
```

### 2. Tailwind CSS Custom Classes
The project uses custom Tailwind utilities defined in `src/index.css`:
```css
.container { /* Custom responsive container */ }
.btn { /* Standardized button styling */ }
```
Always use these classes instead of inline Tailwind for buttons and containers.

### 3. Color System
```javascript
// tailwind.config.js defines custom colors
primary: { 50-950 scale }    // Blue theme for CTAs
secondary: { 50-900 scale }  // Gray theme for text/backgrounds
```
Use `primary-600` for main CTAs, `secondary-600` for body text.

## Three.js Integration Pattern

### Key Files for 3D Features
```
src/components/property/
  ├── Experience.jsx    # Main Three.js scene setup
  ├── Scene.jsx        # 3D model loader and rendering  
  └── Overlay.jsx      # UI overlay for 3D viewer
public/models/
  └── house1.glb       # 3D property model
```

**Usage Pattern:**
```jsx
// Property3D.jsx shows the integration
<Canvas shadows camera={{ position: [0, 0, 5], fov: 30 }}>
  <Experience />
</Canvas>
```

## Database Schema Key Relationships

### Critical Relationships to Understand
```javascript
// User -> Address (one-to-many)
User.location: [{ type: ObjectId, ref: "address" }]

// Order -> User, Product, Payment (many-to-one each)
Order.user: { type: ObjectId, ref: "user", required: true }
Order.product: { type: ObjectId, ref: "product", required: true }
Order.payment: { type: ObjectId, ref: "payment" }

// Product -> ProductBrand, ProductImages (many-to-one, one-to-many)
Product.brand: { type: ObjectId, ref: 'productbrand' }
Product.images: [{ type: ObjectId, ref: 'productimages' }]
```

### Unique Schema Features
- **Soft Deletes:** Most models use `isDeleted: Date` instead of hard deletes
- **Geolocation:** Address and Admin models include GeoJSON points for location queries
- **Slugs:** Products use `mongoose-url-slugs` for SEO-friendly URLs
- **Enums:** Order status, payment methods, districts use strict enums defined in `server/middleware/common`

## Development Workflows

### Running the Project
```bash
npm install --legacy-peer-deps  # Required for dependency resolution
npm start                       # Alias for npm run dev
```

### Adding New API Endpoints
1. Create controller function in `server/controllers/`
2. Add route in appropriate `server/routes/` file
3. Add validation in `server/middlewares/validator/index.js` if needed
4. Use consistent error handling with `asyncErrorHandler` wrapper

### Adding New React Components
1. Use function components with hooks (no class components)
2. Import icons from `react-icons/fi` or `react-icons/fa`
3. Use `framer-motion` for animations (already integrated)
4. Follow the responsive-first approach with Tailwind

## Payment Integration Specifics

### Paytm Gateway Pattern
```javascript
// paymentController.js shows the flow
1. processPayment() - generates Paytm params with checksum
2. paytmResponse() - handles callback verification  
3. addPayment() - stores transaction in database
```

### Web3 Integration Points
- `@walletconnect/web3-provider` and `ethers` are installed
- Frontend shows ETH prices alongside USD
- Connect wallet functionality in PropertyDetail component

## Error Handling Conventions

### Backend Error Pattern
```javascript
// Always use this pattern for async controllers
exports.someController = asyncErrorHandler(async (req, res, next) => {
  // controller logic
  if (!someCondition) {
    return next(new ErrorHandler("Error message", statusCode));
  }
});
```

### Validation Middleware
Located in `server/middlewares/validator/index.js` - comprehensive validation functions for all entities. Always run validation before database operations on admin routes.

## Environment-Specific Notes

### File Uploads & Media
- Uses `express-fileupload` middleware 
- Cloudinary integration for image storage (avatars, product images)
- File validation in validator middleware

### Production Deployment
The `server/app.js` includes production static file serving:
```javascript
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '/frontend/build')))
}
```

## Testing & Debugging

### Key Commands
```bash
npm run build    # Vite build for production
npm run preview  # Preview production build
```

### Common Issues
- **Port conflicts:** Frontend (3000) and backend (4000) must both be available
- **Database:** MongoDB connection is commented out in server.js - uncomment for full functionality  
- **Legacy dependencies:** Use `--legacy-peer-deps` flag for npm installs

## When Working on This Project

1. **Always start with `npm run dev`** to run both servers
2. **Check existing models before creating new ones** - there may be dual implementations
3. **Use the established validation patterns** - don't bypass the middleware
4. **Follow the Tailwind custom classes** - maintain design consistency
5. **Test crypto/payment features carefully** - they involve external APIs
6. **Understand the soft delete pattern** - don't assume hard deletes