# BookMyMovies 🎬

A full-stack movie booking application inspired by BookMyShow, built with **Spring Boot** and **React**.

## 🏗️ Tech Stack

### Backend
- **Java 17** + **Spring Boot 3.2.5**
- **Spring Security 6** + **JWT Authentication**
- **Spring Data JPA** + **Hibernate**
- **MySQL 8** Database
- **Razorpay** Payment Gateway
- **Maven** Build Tool
- **Lombok** + **Springdoc OpenAPI (Swagger)**

### Frontend
- **React 18** + **Vite**
- **Material UI 5** (Premium Dark Theme)
- **React Router v6** (Protected Routes)
- **Axios** (HTTP Client with JWT Interceptor)
- **Context API** (State Management)

## 🎯 Features

### User Features
- ✅ User Registration & Login (JWT)
- ✅ Browse Movies (Search, Filter by Genre/Language)
- ✅ View Movie Details & Reviews
- ✅ Select Show Timing & Theater
- ✅ Interactive Seat Selection (VIP/Premium/Regular)
- ✅ Seat Locking (5-minute TTL)
- ✅ Razorpay Payment Integration
- ✅ Booking Confirmation & History
- ✅ Movie Ratings & Reviews
- ✅ Responsive Dark Mode UI

### Admin Features
- ✅ Analytics Dashboard
- ✅ Add/Edit/Delete Movies
- ✅ Manage Theaters & Screens
- ✅ View All Bookings
- ✅ Revenue Tracking

## 📁 Project Structure

```
BookMyMovies/
├── backend/                    # Spring Boot Application
│   ├── src/main/java/com/bookmymovies/
│   │   ├── controller/         # REST API Controllers
│   │   ├── dto/                # Request/Response DTOs
│   │   ├── entity/             # JPA Entities
│   │   ├── exception/          # Custom Exceptions
│   │   ├── repository/         # JPA Repositories
│   │   ├── security/           # JWT + Spring Security
│   │   ├── service/            # Business Logic
│   │   └── config/             # Configuration
│   └── src/main/resources/
│       └── application.properties
├── frontend/                   # React Application
│   └── src/
│       ├── components/         # Reusable Components
│       ├── pages/              # Page Components
│       ├── services/           # API Service Layer
│       ├── context/            # Auth Context
│       └── theme/              # MUI Theme
├── database/                   # SQL Scripts
│   └── schema.sql
└── README.md
```

## 🚀 Setup & Run

### Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8.0+
- Node.js 18+ & npm

### Backend Setup
```bash
# 1. Create MySQL database
mysql -u root -p -e "CREATE DATABASE bookmymovies"

# 2. Navigate to backend
cd backend

# 3. Build and run
mvn clean spring-boot:run
```
Backend runs on: `http://localhost:8080`

### Frontend Setup
```bash
# 1. Navigate to frontend
cd frontend

# 2. Install dependencies
npm install

# 3. Run dev server
npm run dev
```
Frontend runs on: `http://localhost:5173`

## 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@bookmymovies.com | admin123 |
| User | vishal@gmail.com | user123 |

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login & get JWT |

### Movies (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/movies` | List all movies |
| GET | `/api/movies/{id}` | Get movie details |
| GET | `/api/movies?search=keyword` | Search movies |
| GET | `/api/movies?genre=Action` | Filter by genre |

### Shows & Seats
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/shows/movie/{movieId}` | Shows for a movie |
| GET | `/api/shows/{id}/seats` | Seat layout |

### Bookings (Auth Required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings/my` | My bookings |
| PUT | `/api/bookings/{id}/cancel` | Cancel booking |

### Payments (Auth Required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/create-order/{bookingId}` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify payment |

### Admin Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Dashboard stats |
| POST | `/api/admin/movies` | Add movie |
| PUT | `/api/admin/movies/{id}` | Update movie |
| DELETE | `/api/admin/movies/{id}` | Delete movie |

## 📊 Database ER Diagram

Users → Bookings → BookingSeats → ShowSeats → Seats → Screens → Theaters
Movies → Shows → ShowSeats
Movies → Reviews ← Users
Bookings → Payments

## 👨‍💻 Author

**Vishal Kumar** - Full Stack Java Developer

---
*Built with ❤️ using Spring Boot & React*
