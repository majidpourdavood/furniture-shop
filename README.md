# Furniture Shop API

Backend for a furniture and decor online store built with NestJS and PostgreSQL.

## How to Run

### Prerequisites
- Docker and Docker Compose
- Node.js 20+ (for local development)

### Using Docker (Recommended)
```bash
# Copy environment file
cp example.env .env

# Build and run
docker compose up --build -d
```

The API will be available at `http://localhost:3000` and Swagger docs at `http://localhost:3000/api/docs`.

### Local Development
```bash
# Install dependencies
npm install

# Copy environment file
cp example.env .env

# Ensure PostgreSQL is running and update .env
npm run start:dev
```

## Running Migrations

With Docker Compose, migrations run automatically on startup. To run manually:

```bash
npm run migration:run
```

## Creating Seed Data

With Docker Compose, seed data runs automatically on startup. To run manually:

```bash
npm run seed
```

Seed data includes:
- 4 categories (Mobl, Miz, Sandali, Roshanai)
- 5 products (Mbl Verona, Mbl Milano, Miz Ghazakhorri Royal, Sandali Goshi Deluxe, Lamp Saghfi Crystal)
- 8 variants (including one with 0 stock)
- 4 attributes (Color, Material, Size, Brand)
- 8 media entries (images and videos)

## Running Tests

```bash
npm test
```

Tests use mocked repositories and cover:
- Category CRUD operations
- Product listing with filters
- Order creation with stock validation
- Payment processing
- Product variant management

## Project Structure

```
src/
├── main.ts                         # Entry point with Swagger setup
├── app.module.ts                   # Root module with TypeORM config
├── data-source.ts                  # TypeORM CLI data source
├── common/
│   ├── enums/                      # Shared enums (OrderStatus, PaymentStatus, MediaType)
│   └── filters/                    # Global exception filter
├── modules/
│   ├── category/                   # Category CRUD
│   ├── product/                    # Product listing with filtering/sorting/pagination
│   ├── product-variant/            # Variant management per product
│   ├── attribute/                  # Dynamic attributes (Color, Material, Size, etc.)
│   ├── product-media/              # Media management (images/videos)
│   ├── order/                      # Order creation with stock validation
│   └── payment/                    # Mock payment processing
└── database/
    └── seeds/                      # Seed data script
```

## Database Model

### Tables
- **categories** - Product categories (hierarchical via self-referencing)
- **products** - Product information with category FK
- **product_variants** - Sellable variants with SKU, price, stock
- **attributes** - Dynamic attribute definitions (Color, Material, Size, etc.)
- **attribute_values** - Values for each attribute (Sabz, Krem, Mokhmal, etc.)
- **variant_attribute_values** - Many-to-many between variants and attribute values
- **product_media** - Images and videos for products/variants
- **orders** - Customer orders with order number, status, totals
- **order_items** - Line items per order (snapshot of price at purchase)
- **payments** - Payment records per order

### Design Patterns Used
- **Repository Pattern** - Data access via TypeORM repositories
- **Service Layer** - Business logic in services, controllers handle HTTP
- **DTO Pattern** - Input validation via class-validator DTOs
- **Unit of Work** - Transactional order creation
- **Module Pattern** - Feature modules with encapsulated domains

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `GET /api/products/` | List products with filtering, pagination, sorting |
| GET | `GET /api/products/{id}` | Product details with variants and media |
| POST | `POST /api/orders/` | Create order with stock validation |
| POST | `POST /api/payments/` | Process mock payment |
| GET | `GET /api/categories/` | List categories |
| GET | `GET /api/attributes/` | List attributes |
| GET | `GET /api/media/product/{id}` | Get product media |

### Product Filtering Examples
```
GET /api/products/?category=sofa&color=Sabz&min_price=10000000&max_price=50000000&in_stock=true&sort_by=price&sort_order=ASC&page=1&limit=10
```

## Choice of Language and Framework

- **NestJS** - Modular architecture, dependency injection, strong typing, decorator-based design
- **TypeORM** - Type-safe database access with entity relations
- **PostgreSQL** - Relational database with JSON support for future extensions
- **Swagger** - Automatic API documentation generation

## Assumptions

- User ID is fixed to 1 (no authentication)
- No real payment gateway integration
- File URLs are stored, not actual files
- Category nesting uses parentId for future hierarchy
- Prices are in IRR (Iranian Rial)

## Limitations

- No authentication/authorization
- No real file upload
- No real payment gateway
- No shipping/courier integration
- No discount/coupon system
- No cart functionality
- No admin panel

## Future Improvements for Production Scale

- Implement caching (Redis) for product listing
- Add Elasticsearch for full-text product search
- Implement database read replicas for scalability
- Add message queue (RabbitMQ) for async order processing
- Implement comprehensive logging with structured logging
- Add rate limiting and API versioning
- Implement CI/CD pipeline
- Add database indexing for frequently queried columns
- Implement soft delete for all entities
- Add audit logging for data changes
- Implement event sourcing for order state machine
