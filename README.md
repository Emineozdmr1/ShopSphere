# ShopSphere

**A Modern Full-Stack E-Commerce Platform**

ShopSphere is a modern, responsive, and full-stack e-commerce platform built to provide a seamless, user-friendly, and secure online shopping experience.

The application combines a customer-facing storefront with a comprehensive administrative dashboard, supporting real-world e-commerce workflows such as product management, inventory tracking, authentication, and order processing.

## Live Demo

**[Visit ShopSphere](https://shop-sphere-five-ashy.vercel.app)**

## Features

### Customer Experience
- Modern, responsive, and premium storefront design
- Product browsing and detailed product pages
- Women, men, and unisex product collections
- Category and subcategory navigation
- Product search, filtering, and sorting
- Product variants including colors and sizes
- Shopping cart and favorites
- User registration, login, and session management
- Profile, address, and size preference management
- Order placement and order history
- Order cancellation based on store policies

### Admin Dashboard
- Store overview and dashboard statistics
- Product and inventory management
- Category and subcategory management
- Order management and status updates
- Customer management
- Sales reports and analytics
- Store, shipping, and order configuration
- Store appearance and announcement management

### Backend & Security
- RESTful API architecture
- JWT authentication with HTTP-only cookies
- Role-based access control
- Secure password hashing with bcrypt
- Request rate limiting
- CORS and origin validation
- Server-side validation
- Order idempotency protection
- Transaction-based order and inventory operations
- Order item snapshots for historical purchase accuracy
- Relational database management with Prisma ORM

## Technology Stack

### Frontend
- Next.js 16
- React
- TypeScript
- Tailwind CSS
- Recharts

### Backend
- Node.js
- Express.js
- TypeScript
- Prisma ORM 7
- JSON Web Tokens (JWT)
- bcryptjs

### Database & Deployment
- PostgreSQL
- Neon
- Vercel
- Railway

### Development Tools
- Git
- GitHub
- Postman
- VS Code

## Architecture

ShopSphere follows a client-server architecture:

- **Frontend:** Next.js application providing the customer storefront and administrative interface.
- **Backend:** Express.js REST API handling authentication, business logic, product operations, and order management.
- **Database:** PostgreSQL hosted on Neon and managed through Prisma ORM.
- **Deployment:** Frontend deployed on Vercel, backend deployed on Railway, and database hosted on Neon.

## Planned Improvements

- Payment gateway integration
- Discount and coupon management
- Promotional campaigns
- Product reviews and ratings
- Shipment tracking
- Email notifications
- Automated testing and monitoring
