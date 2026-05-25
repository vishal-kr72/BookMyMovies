# BookMyMovies — Full-Stack Application Implementation Plan

## Background & Current State

The workspace at `c:\Users\Vishal\Desktop\BookMyMovies` currently contains a **basic Core Java + JDBC console application** with:
- Plain POJO entities (Movie, User, Booking, Show, Theater, Seat) — no JPA annotations
- A `DataBaseConfig` class using raw `DriverManager` connections
- A `BookMyMovieSys` service with raw SQL queries
- A console-based `BookMyMovieApp` main class

**Goal:** Transform this into a production-grade, full-stack **BookMyMovies** application (BookMyShow clone) with:
- **Backend:** Spring Boot 3, Spring Security 6, JPA/Hibernate, JWT, MySQL, Maven
- **Frontend:** React 18, Axios, React Router v6, Material UI
- **Architecture:** Clean layered architecture with DTOs, global exception handling, role-based auth

> [!IMPORTANT]
> The existing `src/` directory with plain Java files will be **archived** (moved to `src_legacy/`) and replaced with a proper Maven + Spring Boot project structure. No existing code will be lost.

---

## System Architecture

```mermaid
graph TB
    subgraph Frontend["Frontend (React 18 + Vite)"]
        UI[React Components]
        Router[React Router v6]
        Axios[Axios HTTP Client]
        MUI[Material UI]
        CTX[Context API - Auth State]
    end

    subgraph Backend["Backend (Spring Boot 3)"]
        CTRL[REST Controllers]
        SEC[Spring Security + JWT Filter]
        SVC[Service Layer]
        REPO[JPA Repositories]
        EXC[Global Exception Handler]
    end

    subgraph Database["MySQL Database"]
        DB[(bookmymovies DB)]
    end

    UI --> Router
    Router --> Axios
    Axios -->|HTTP + JWT Token| SEC
    SEC --> CTRL
    CTRL --> SVC
    SVC --> REPO
    REPO -->|JPA/Hibernate| DB
    CTRL --> EXC
```

---

## User Roles

| Role | Capabilities |
|------|-------------|
| **ROLE_USER** | Register, login, browse movies, search/filter, select show & seats, book tickets, make payment, view booking history, rate/review movies |
| **ROLE_ADMIN** | All user capabilities + Add/update/delete movies, manage theaters & screens, manage shows, view all bookings, view analytics dashboard |

---

## Database Schema (ER Diagram)

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : makes
    USERS ||--o{ REVIEWS : writes
    MOVIES ||--o{ SHOWS : "screened in"
    MOVIES ||--o{ REVIEWS : receives
    THEATERS ||--o{ SCREENS : contains
    SCREENS ||--o{ SHOWS : hosts
    SCREENS ||--o{ SEATS : has
    SHOWS ||--o{ SHOW_SEATS : generates
    SEATS ||--o{ SHOW_SEATS : mapped
    BOOKINGS ||--o{ BOOKING_SEATS : includes
    SHOW_SEATS ||--o{ BOOKING_SEATS : reserved
    BOOKINGS ||--|| PAYMENTS : "paid via"

    USERS {
        BIGINT id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR password
        VARCHAR phone
        ENUM role "ADMIN/USER"
        TIMESTAMP created_at
    }

    MOVIES {
        BIGINT id PK
        VARCHAR title
        TEXT description
        VARCHAR genre
        VARCHAR language
        INT duration_minutes
        DATE release_date
        VARCHAR poster_url
        VARCHAR trailer_url
        DECIMAL rating
        TIMESTAMP created_at
    }

    THEATERS {
        BIGINT id PK
        VARCHAR name
        VARCHAR city
        VARCHAR address
        TIMESTAMP created_at
    }

    SCREENS {
        BIGINT id PK
        BIGINT theater_id FK
        VARCHAR screen_name
        INT total_seats
    }

    SEATS {
        BIGINT id PK
        BIGINT screen_id FK
        VARCHAR seat_number
        ENUM seat_type "REGULAR/PREMIUM/VIP"
        DECIMAL price
    }

    SHOWS {
        BIGINT id PK
        BIGINT movie_id FK
        BIGINT screen_id FK
        DATETIME show_time
        DECIMAL base_price
        TIMESTAMP created_at
    }

    SHOW_SEATS {
        BIGINT id PK
        BIGINT show_id FK
        BIGINT seat_id FK
        ENUM status "AVAILABLE/LOCKED/BOOKED"
        TIMESTAMP locked_until
    }

    BOOKINGS {
        BIGINT id PK
        BIGINT user_id FK
        BIGINT show_id FK
        INT total_seats
        DECIMAL total_amount
        ENUM status "PENDING/CONFIRMED/CANCELLED"
        TIMESTAMP booking_time
    }

    BOOKING_SEATS {
        BIGINT id PK
        BIGINT booking_id FK
        BIGINT show_seat_id FK
    }

    PAYMENTS {
        BIGINT id PK
        BIGINT booking_id FK
        DECIMAL amount
        ENUM payment_method "CREDIT_CARD/DEBIT_CARD/UPI/NET_BANKING"
        ENUM status "PENDING/SUCCESS/FAILED"
        VARCHAR transaction_id
        TIMESTAMP payment_time
    }

    REVIEWS {
        BIGINT id PK
        BIGINT user_id FK
        BIGINT movie_id FK
        INT rating
        TEXT comment
        TIMESTAMP created_at
    }
```

---

## Open Questions

> [!IMPORTANT]
> **MySQL Credentials:** The existing code uses `root/root` on `localhost:3306/bookmymovies`. Should I continue with these credentials, or do you want different ones?

> [!IMPORTANT]
> **Existing Code:** I will move the current `src/` folder to `src_legacy/` for reference, then create a fresh Maven project. Is that acceptable?

> [!IMPORTANT]
> **Payment Gateway:** Should I implement a **dummy payment simulation** (recommended for learning/portfolio), or integrate a real gateway like **Razorpay**? The plan below uses a dummy gateway that can be swapped later.

---

## Proposed Changes — Mega-Phase Breakdown

This project is organized into **6 Mega-Phases**, each independently buildable and testable.

---

### Mega-Phase 1: Project Scaffolding & Database Setup

> **Goal:** Create the Maven Spring Boot project, configure MySQL, create the database schema, and set up Git.

---

#### 1.1 Archive Existing Code & Create Maven Project

##### [ARCHIVE] Move `src/` → `src_legacy/`
Preserve the original console application for reference.

##### [NEW] `backend/pom.xml`
Maven POM with dependencies:
- `spring-boot-starter-web`
- `spring-boot-starter-data-jpa`
- `spring-boot-starter-security`
- `spring-boot-starter-validation`
- `spring-boot-starter-mail`
- `mysql-connector-j`
- `lombok`
- `jjwt-api` / `jjwt-impl` / `jjwt-jackson` (v0.12.x)
- `springdoc-openapi-starter-webmvc-ui` (Swagger)

##### [NEW] `backend/src/main/java/com/bookmymovies/BookMyMoviesApplication.java`
Spring Boot main class with `@SpringBootApplication`.

##### [NEW] `backend/src/main/resources/application.properties`
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/bookmymovies
spring.datasource.username=root
spring.datasource.password=root
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
server.port=8080
app.jwt.secret=BookMyMoviesSecretKey2024BookMyMoviesSecretKey2024
app.jwt.expiration-ms=86400000
```

---

#### 1.2 Database SQL Scripts

##### [NEW] `database/schema.sql`
Complete DDL with all 10 tables (users, movies, theaters, screens, seats, shows, show_seats, bookings, booking_seats, payments, reviews).

##### [NEW] `database/seed-data.sql`
Sample data: 2 users (1 admin, 1 user), 5 movies, 3 theaters, 6 screens, seats, shows, and sample bookings.

---

#### 1.3 Git Initialization

##### [NEW] `backend/.gitignore`
Standard Spring Boot gitignore (target/, .idea/, *.iml, etc.)

##### [NEW] `README.md`
Project description, setup instructions, tech stack, API docs link.

---

#### **Verification:** 
- `mvn clean compile` succeeds
- Application starts and connects to MySQL
- Hibernate auto-creates tables

---

### Mega-Phase 2: Backend — Entities, Repositories & Services

> **Goal:** Create all JPA entities with relationships, repository interfaces, DTOs, and service layer with business logic.

---

#### 2.1 Entity Classes

All entities under `com.bookmymovies.entity`:

##### [NEW] `User.java`
Fields: id, name, email, password, phone, role (ADMIN/USER), createdAt. Relationships: OneToMany → bookings, reviews.

##### [NEW] `Movie.java`  
Fields: id, title, description, genre, language, durationMinutes, releaseDate, posterUrl, trailerUrl, rating, createdAt. Relationships: OneToMany → shows, reviews.

##### [NEW] `Theater.java`
Fields: id, name, city, address, createdAt. Relationships: OneToMany → screens.

##### [NEW] `Screen.java`
Fields: id, screenName, totalSeats. Relationships: ManyToOne → theater, OneToMany → seats, shows.

##### [NEW] `Seat.java`
Fields: id, seatNumber, seatType (REGULAR/PREMIUM/VIP), price. Relationships: ManyToOne → screen, OneToMany → showSeats.

##### [NEW] `Show.java`
Fields: id, showTime, basePrice, createdAt. Relationships: ManyToOne → movie, screen, OneToMany → showSeats, bookings.

##### [NEW] `ShowSeat.java`
Fields: id, status (AVAILABLE/LOCKED/BOOKED), lockedUntil. Relationships: ManyToOne → show, seat.

##### [NEW] `Booking.java`
Fields: id, totalSeats, totalAmount, status (PENDING/CONFIRMED/CANCELLED), bookingTime. Relationships: ManyToOne → user, show, OneToMany → bookingSeats, OneToOne → payment.

##### [NEW] `BookingSeat.java`
Fields: id. Relationships: ManyToOne → booking, showSeat.

##### [NEW] `Payment.java`
Fields: id, amount, paymentMethod, status, transactionId, paymentTime. Relationships: OneToOne → booking.

##### [NEW] `Review.java`
Fields: id, rating, comment, createdAt. Relationships: ManyToOne → user, movie.

##### [NEW] Enums: `Role.java`, `SeatType.java`, `BookingStatus.java`, `PaymentMethod.java`, `PaymentStatus.java`, `ShowSeatStatus.java`

---

#### 2.2 DTOs

All DTOs under `com.bookmymovies.dto`:

##### [NEW] Request DTOs:
- `RegisterRequest.java` (name, email, password, phone)
- `LoginRequest.java` (email, password)
- `MovieRequest.java` (title, description, genre, language, duration, releaseDate, posterUrl, trailerUrl)
- `TheaterRequest.java` (name, city, address)
- `ScreenRequest.java` (theaterId, screenName, totalSeats)
- `ShowRequest.java` (movieId, screenId, showTime, basePrice)
- `BookingRequest.java` (showId, seatIds[])
- `PaymentRequest.java` (bookingId, paymentMethod)
- `ReviewRequest.java` (movieId, rating, comment)

##### [NEW] Response DTOs:
- `AuthResponse.java` (token, role, name, email)
- `MovieResponse.java` (all movie fields + average rating)
- `TheaterResponse.java` (with screens list)
- `ShowResponse.java` (with movie name, theater name, screen name, available seats count)
- `BookingResponse.java` (with show details, seat numbers, payment status)
- `PaymentResponse.java`
- `SeatLayoutResponse.java` (seat grid with availability status)
- `ApiResponse.java` (generic wrapper: success, message, data)

---

#### 2.3 Repository Layer

All repositories under `com.bookmymovies.repository`:

##### [NEW] `UserRepository.java` — `findByEmail()`, `existsByEmail()`
##### [NEW] `MovieRepository.java` — `findByGenre()`, `findByLanguage()`, `searchByTitle()`
##### [NEW] `TheaterRepository.java` — `findByCity()`
##### [NEW] `ScreenRepository.java` — `findByTheaterId()`
##### [NEW] `SeatRepository.java` — `findByScreenId()`
##### [NEW] `ShowRepository.java` — `findByMovieId()`, `findByScreenId()`, `findByMovieIdAndScreenTheaterCity()`
##### [NEW] `ShowSeatRepository.java` — `findByShowId()`, `findByShowIdAndStatus()`
##### [NEW] `BookingRepository.java` — `findByUserId()`, `findByShowId()`
##### [NEW] `BookingSeatRepository.java` — `findByBookingId()`
##### [NEW] `PaymentRepository.java` — `findByBookingId()`
##### [NEW] `ReviewRepository.java` — `findByMovieId()`, `findByUserId()`

---

#### 2.4 Service Layer

All services under `com.bookmymovies.service`:

##### [NEW] `MovieService.java` — CRUD, search, filter by genre/language
##### [NEW] `TheaterService.java` — CRUD, find by city
##### [NEW] `ScreenService.java` — CRUD, auto-generate seats on screen creation
##### [NEW] `ShowService.java` — CRUD, get shows for movie/theater combination
##### [NEW] `SeatService.java` — Get seat layout for a show with availability
##### [NEW] `BookingService.java` — Create booking with seat locking, confirm/cancel booking
##### [NEW] `PaymentService.java` — Process payment, update booking status
##### [NEW] `ReviewService.java` — Add/get reviews for movies
##### [NEW] `UserService.java` — Profile management, booking history

---

#### **Verification:**
- All entities mapped correctly, tables created by Hibernate
- Repository queries tested via integration tests or manual DB inspection

---

### Mega-Phase 3: Security — JWT Authentication & Authorization

> **Goal:** Implement complete Spring Security 6 + JWT authentication with role-based access control.

---

#### 3.1 Security Configuration

All security classes under `com.bookmymovies.security`:

##### [NEW] `JwtService.java`
- Generate JWT token with claims (email, role)
- Validate token (signature + expiration)
- Extract username from token
- Uses JJWT library with HS256

##### [NEW] `JwtAuthenticationFilter.java` (extends `OncePerRequestFilter`)
- Extract Bearer token from Authorization header
- Validate token and set SecurityContext
- Skip filter for public endpoints

##### [NEW] `CustomUserDetailsService.java` (implements `UserDetailsService`)
- Load user from MySQL by email
- Map to Spring Security `UserDetails` with granted authorities

##### [NEW] `SecurityConfig.java`
- `SecurityFilterChain` bean with stateless session
- CSRF disabled (REST API)
- CORS configured for React dev server (localhost:5173)
- Public endpoints: `/api/auth/**`, `/api/movies` (GET), `/api/movies/{id}` (GET)
- Admin endpoints: `/api/admin/**`
- All other endpoints: authenticated
- JWT filter registered before `UsernamePasswordAuthenticationFilter`

##### [NEW] `AuthController.java` (under `controller` package)
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Authenticate & return JWT
- Password hashing with BCrypt

---

#### **Verification:**
- Register a new user → password stored as BCrypt hash
- Login → receive JWT token
- Access protected endpoint without token → 401
- Access protected endpoint with valid token → 200
- Admin endpoint with USER role → 403

---

### Mega-Phase 4: REST Controllers & Exception Handling

> **Goal:** Build all REST API endpoints and implement global exception handling.

---

#### 4.1 Controllers

All controllers under `com.bookmymovies.controller`:

##### [NEW] `MovieController.java`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/movies` | Public | List all movies (with search/filter) |
| GET | `/api/movies/{id}` | Public | Get movie details with reviews |
| POST | `/api/admin/movies` | Admin | Add new movie |
| PUT | `/api/admin/movies/{id}` | Admin | Update movie |
| DELETE | `/api/admin/movies/{id}` | Admin | Delete movie |

##### [NEW] `TheaterController.java`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/theaters` | Public | List theaters (filter by city) |
| GET | `/api/theaters/{id}` | Public | Get theater with screens |
| POST | `/api/admin/theaters` | Admin | Add theater |
| PUT | `/api/admin/theaters/{id}` | Admin | Update theater |
| DELETE | `/api/admin/theaters/{id}` | Admin | Delete theater |

##### [NEW] `ShowController.java`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/shows/movie/{movieId}` | Public | Get shows for a movie |
| GET | `/api/shows/{id}/seats` | Auth | Get seat layout |
| POST | `/api/admin/shows` | Admin | Create show |
| DELETE | `/api/admin/shows/{id}` | Admin | Delete show |

##### [NEW] `BookingController.java`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/bookings` | Auth | Create booking (lock seats) |
| GET | `/api/bookings/my` | Auth | Get user's bookings |
| GET | `/api/bookings/{id}` | Auth | Get booking details |
| PUT | `/api/bookings/{id}/cancel` | Auth | Cancel booking |
| GET | `/api/admin/bookings` | Admin | View all bookings |

##### [NEW] `PaymentController.java`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/payments` | Auth | Process payment for booking |
| GET | `/api/payments/{bookingId}` | Auth | Get payment status |

##### [NEW] `ReviewController.java`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/reviews` | Auth | Add review |
| GET | `/api/reviews/movie/{movieId}` | Public | Get reviews for movie |

##### [NEW] `AdminController.java`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/dashboard` | Admin | Dashboard stats |
| GET | `/api/admin/users` | Admin | List all users |

---

#### 4.2 Exception Handling

Under `com.bookmymovies.exception`:

##### [NEW] `GlobalExceptionHandler.java` (`@ControllerAdvice`)
- Handle `ResourceNotFoundException`
- Handle `BadRequestException`
- Handle `SeatAlreadyBookedException`
- Handle `UnauthorizedException`
- Handle `MethodArgumentNotValidException` (validation errors)
- Handle generic `Exception`
- All responses use `ApiResponse` wrapper

##### [NEW] Custom Exceptions:
- `ResourceNotFoundException.java`
- `BadRequestException.java`
- `SeatAlreadyBookedException.java`
- `DuplicateResourceException.java`
- `PaymentFailedException.java`

---

#### 4.3 CORS Configuration

##### [NEW] `WebConfig.java`
- Allow origin: `http://localhost:5173` (Vite dev server)
- Allow methods: GET, POST, PUT, DELETE, OPTIONS
- Allow headers: Authorization, Content-Type
- Allow credentials: true

---

#### **Verification:**
- Test ALL endpoints via Postman
- Verify role-based access (admin vs user)
- Verify validation errors return proper format
- Verify 404/400/500 responses use ApiResponse wrapper

---

### Mega-Phase 5: React Frontend

> **Goal:** Build a complete, stunning React frontend with Material UI, all pages, and full API integration.

---

#### 5.1 React Project Setup

##### [NEW] `frontend/` — Vite + React project
```
npx -y create-vite@latest ./ --template react
npm install @mui/material @emotion/react @emotion/styled @mui/icons-material
npm install axios react-router-dom@6
npm install @fontsource/inter
```

---

#### 5.2 Project Structure

```
frontend/src/
├── assets/                    # Images, icons
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx         # App navbar with auth state
│   │   ├── Footer.jsx         # Footer component
│   │   └── Layout.jsx         # Main layout wrapper
│   ├── common/
│   │   ├── ProtectedRoute.jsx # Auth guard
│   │   ├── AdminRoute.jsx     # Admin guard
│   │   ├── LoadingSpinner.jsx
│   │   └── MovieCard.jsx      # Reusable movie card
│   └── booking/
│       ├── SeatSelector.jsx   # Interactive seat grid
│       └── BookingSummary.jsx # Booking confirmation
├── pages/
│   ├── Home.jsx               # Hero + Now Showing + Coming Soon
│   ├── MovieList.jsx          # Search, filter, browse
│   ├── MovieDetails.jsx       # Movie info + shows + reviews
│   ├── SeatSelection.jsx      # Interactive seat map
│   ├── BookingPage.jsx        # Booking summary + payment
│   ├── PaymentPage.jsx        # Payment form
│   ├── BookingConfirmation.jsx # Ticket/receipt
│   ├── MyBookings.jsx         # User booking history
│   ├── Login.jsx              # Login form
│   ├── Register.jsx           # Registration form
│   └── admin/
│       ├── Dashboard.jsx      # Admin analytics dashboard
│       ├── ManageMovies.jsx   # CRUD movies
│       ├── ManageTheaters.jsx # CRUD theaters
│       ├── ManageShows.jsx    # CRUD shows
│       └── ViewBookings.jsx   # All bookings
├── services/
│   ├── api.js                 # Axios instance with JWT interceptor
│   ├── authService.js         # Login, register, token management
│   ├── movieService.js        # Movie API calls
│   ├── bookingService.js      # Booking API calls
│   ├── paymentService.js      # Payment API calls
│   └── adminService.js        # Admin API calls
├── context/
│   └── AuthContext.jsx        # Auth state management
├── hooks/
│   ├── useAuth.js             # Auth hook
│   └── useApi.js              # Generic API hook
├── theme/
│   └── theme.js               # MUI custom theme (dark mode support)
├── App.jsx                    # Router setup
├── main.jsx                   # Entry point
└── index.css                  # Global styles
```

---

#### 5.3 Key UI Features

- **Dark/Light Mode Toggle** — Persisted in localStorage
- **Hero Section** — Full-width banner with featured movies carousel
- **Movie Cards** — Hover animations, gradient overlays, rating badges
- **Seat Selection** — Interactive grid with color-coded seat types (Regular/Premium/VIP), real-time availability
- **Booking Flow** — Multi-step wizard with progress indicator
- **Responsive Design** — Mobile-first, works on all screen sizes
- **Micro-animations** — Page transitions, button hover effects, loading states
- **Glass-morphism** — Frosted glass effects on cards and modals
- **Premium Color Palette** — Deep purples, electric blues, accent golds

---

#### **Verification:**
- All pages render correctly
- Navigation works (React Router)
- Login/Register flow works end-to-end
- Movie browsing → Show selection → Seat selection → Payment → Confirmation flow
- Admin dashboard CRUD operations work
- Responsive on mobile viewport
- Dark/Light mode toggle works

---

### Mega-Phase 6: Advanced Features, Polish & Deployment

> **Goal:** Add advanced features, polish the UI, and prepare for deployment.

---

#### 6.1 Advanced Backend Features

##### [NEW] `EmailService.java` — Send booking confirmation emails (Spring Mail)
##### [MODIFY] `BookingService.java` — Seat locking with TTL (5-minute lock timeout)
##### [NEW] Scheduled task to release expired seat locks

#### 6.2 Advanced Frontend Features

- Search movies by title (debounced search)
- Filter by genre, language, rating
- Movie reviews with star ratings
- Booking history with downloadable tickets
- Profile page

#### 6.3 Deployment Preparation

##### [NEW] `backend/Dockerfile`
##### [NEW] `frontend/Dockerfile`  
##### [MODIFY] `application.properties` → `application-prod.properties` with environment variables
##### [NEW] `.github/workflows/ci.yml` — GitHub Actions CI pipeline

#### 6.4 Documentation

##### [NEW] `API_DOCUMENTATION.md` — Complete API reference
##### [MODIFY] `README.md` — Full project documentation with setup guide
##### [NEW] `INTERVIEW_GUIDE.md` — Interview questions and resume description

---

## Verification Plan

### Automated Tests
1. **Backend compilation:** `mvn clean compile` — must succeed
2. **Backend startup:** `mvn spring-boot:run` — must start on port 8080, connect to MySQL
3. **Frontend build:** `npm run build` — must succeed with no errors
4. **Frontend dev:** `npm run dev` — must start on port 5173

### API Testing (Postman / Browser)
1. Register user → Login → Get JWT token
2. Browse movies (GET /api/movies) without auth
3. Book seats (POST /api/bookings) with auth → Verify seat lock
4. Process payment (POST /api/payments) → Verify booking confirmed
5. Admin add movie (POST /api/admin/movies) → Verify admin-only access

### Browser Testing
1. Full booking flow: Home → Movie → Show → Seats → Payment → Confirmation
2. Admin flow: Login as admin → Dashboard → Add movie → Verify
3. Responsive: Test at 320px, 768px, 1024px, 1440px widths
4. Dark/Light mode toggle

### Manual Verification
- Database tables created correctly with proper relationships
- JWT token includes role claim
- Seat locking prevents double-booking
- Payment failure rolls back booking

---

## Execution Order Summary

| Phase | Description | Estimated Files |
|-------|-------------|----------------|
| **Mega-Phase 1** | Project scaffolding, Maven, DB scripts, Git | ~8 files |
| **Mega-Phase 2** | Entities, DTOs, Repositories, Services | ~45 files |
| **Mega-Phase 3** | JWT Auth, Spring Security | ~6 files |
| **Mega-Phase 4** | REST Controllers, Exception Handling, CORS | ~15 files |
| **Mega-Phase 5** | React Frontend (all pages, components, services) | ~35 files |
| **Mega-Phase 6** | Advanced features, deployment, docs | ~10 files |
| **Total** | | **~119 files** |

> [!WARNING]
> **MySQL must be running** on `localhost:3306` with a database named `bookmymovies` before starting Phase 1 verification. The Spring Boot app will auto-create tables via `spring.jpa.hibernate.ddl-auto=update`.

> [!TIP]
> I recommend we build and test **one mega-phase at a time**. After each phase, we verify it works before moving on. This prevents cascading bugs and makes debugging easier.
