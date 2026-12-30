# ShopSphere

**A Modern Full-Stack E-Commerce Platform**

ShopSphere is a full-stack e-commerce application built to provide a modern, user-friendly, and secure online shopping experience. The platform features a multi-category storefront, customer account management, shopping cart, order workflows, and a comprehensive administrative dashboard.

The project focuses on clean architecture, maintainable code, responsive design, and real-world e-commerce workflows.

## Features

### Customer Experience
- Product browsing and detailed product pages
- Women, men, and unisex product collections
- Category and subcategory navigation
- Product search, filtering, and sorting
- Product variants such as colors and sizes
- Shopping cart and favorites
- User registration and authentication
- Profile, address, and size preference management
- Order placement and order history
- Order cancellation based on store policies

### Admin Dashboard
- Store overview and statistics
- Product and inventory management
- Category and subcategory management
- Order management and status updates
- Customer management
- Sales reports and analytics
- Store, shipping, and order settings
- Store appearance management

### Backend & Security
- RESTful API architecture
- JWT authentication with HTTP-only cookies
- Role-based authorization
- Secure password hashing
- Request rate limiting
- CORS and origin validation
- Server-side validation
- Order idempotency protection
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

### Database & Tools
- PostgreSQL
- Neon
- Git
- GitHub
- Postman

## Architecture

ShopSphere follows a client-server architecture:

- **Frontend:** Next.js application providing the customer-facing storefront and administrative interface.
- **Backend:** Express.js REST API handling authentication, business logic, product operations, and order management.
- **Database:** PostgreSQL database managed through Prisma ORM.

## Planned Improvements

- Payment integration
- Discount and coupon management
- Promotional campaigns
- Product reviews and ratings
- Enhanced inventory management
- Shipment tracking
- Email notifications
- Automated testing and monitoring
