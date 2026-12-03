# Personal Finance Tracker API

A REST API for tracking personal income and expenses. Users can register, log in, manage their transactions, view financial summaries and upload files to Cloudinary.

## Live Demo

| | Link |
|---|---|
| API base URL | https://personal-finance-tracker-irod.onrender.com |
| API docs (Swagger UI) | https://personal-finance-tracker-irod.onrender.com/docs |
| Health check | https://personal-finance-tracker-irod.onrender.com/api/health |

> The API is hosted on Render. On the free plan the service sleeps when idle, so the first request can take about a minute.

## Features

- User registration and login with JWT authentication (tokens expire after 7 days)
- Password hashing with bcrypt
- Create, read, update and delete income and expense transactions
- Each user can only access their own transactions
- Overall summary (total income, total expense, balance)
- Monthly summary grouped by category
- Default income and expense categories
- File upload to Cloudinary (maximum 5 MB)
- Request validation with Zod
- Security headers (Helmet), CORS and rate limiting (100 requests per 15 minutes)
- Interactive API documentation with Swagger UI
- Admin-only overview of users and spending

## Tech Stack

| Area | Tools |
|---|---|
| Runtime | Node.js (ES modules) |
| Framework | Express 5 |
| Database | MongoDB with Mongoose |
| Authentication | JSON Web Token, bcryptjs |
| Validation | Zod |
| File upload | Multer, Cloudinary |
| Security | Helmet, CORS, express-rate-limit |
| Documentation | swagger-ui-express |
| Deployment | Render, MongoDB Atlas |

## Getting Started

### Prerequisites

- Node.js 20.19 or newer
- MongoDB (installed locally, or a MongoDB Atlas cluster)
- A Cloudinary account

### Installation

```bash
git clone https://github.com/IsmailOlyan/personal-finance-tracker.git
cd personal-finance-tracker
npm install
```

Create a `.env` file in the project root (see below), then start the server:

```bash
npm run dev
```

The API runs at `http://localhost:5000` and the docs at `http://localhost:5000/docs`. In Swagger UI, select **Local Development Server** from the **Servers** list.

## Environment Variables

```dotenv
PORT=5000
NODE_ENV=development

MONGO_URI_DEV=mongodb://localhost:27017/personal-finance-tracker
MONGO_URI_PRO=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/personal-finance-tracker?retryWrites=true&w=majority

JWT_SECRET=<a_long_random_string>

CLOUDINARY_CLOUD_NAME=<your_cloud_name>
CLOUDINARY_API_KEY=<your_api_key>
CLOUDINARY_API_SECRET=<your_api_secret>
```

| `NODE_ENV` | Database used |
|---|---|
| `production` | `MONGO_URI_PRO` |
| anything else | `MONGO_URI_DEV` |

To generate a strong `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> Never commit your `.env` file. It is already listed in `.gitignore`.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start with nodemon (auto-restart) |
| `npm start` | Start with Node.js (production) |

## API Endpoints

Protected routes require this header:

```
Authorization: Bearer <token>
```

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/health` | Check that the API is running | No |
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Log in and receive a token | No |
| GET | `/api/auth/me` | Get the logged-in user's profile | Yes |
| GET | `/api/transactions` | List your transactions | Yes |
| POST | `/api/transactions` | Create a transaction | Yes |
| GET | `/api/transactions/summary` | Total income, expense and balance | Yes |
| GET | `/api/transactions/monthly-summary` | Monthly totals by category (optional `?month=YYYY-MM`) | Yes |
| GET | `/api/transactions/{id}` | Get one transaction | Yes |
| PUT | `/api/transactions/{id}` | Update a transaction | Yes |
| DELETE | `/api/transactions/{id}` | Delete a transaction | Yes |
| GET | `/api/categories` | List categories (optional `?type=income` or `?type=expense`) | Yes |
| POST | `/api/upload/profile-picture` | Upload a file (form field: `file`) and get its URL | Yes |
| GET | `/api/admin/overview` | Totals and top spending categories (admin role only) | Yes |

### Making a user an admin

New accounts get the `user` role. To make one an admin, edit that user's document in the `users` collection (for example in MongoDB Atlas) and set `role` to `admin`.

## Example Requests

### Register

`POST /api/auth/register`

```json
{
  "name": "Ahmed Ali",
  "email": "ahmed@example.com",
  "password": "Ahmed12345"
}
```

### Log in

`POST /api/auth/login`

```json
{
  "email": "ahmed@example.com",
  "password": "Ahmed12345"
}
```

### Create a transaction

`POST /api/transactions`

```json
{
  "type": "expense",
  "amount": 50,
  "category": "Food",
  "description": "Weekly groceries",
  "date": "2026-12-03"
}
```

### Monthly summary response

`GET /api/transactions/monthly-summary?month=2026-12`

```json
{
  "count": 1,
  "summary": [
    {
      "month": "2026-12",
      "totalIncome": 0,
      "totalExpense": 50,
      "net": -50,
      "byCategory": {
        "Food": { "income": 0, "expense": 50 }
      }
    }
  ]
}
```

## Project Structure

```
personal-finance-tracker/
├── config/           # Database and Cloudinary configuration
├── controllers/      # Request handling logic
├── docs/             # Swagger specification
├── middleware/       # Auth, validation, upload, logging, errors
├── models/           # Mongoose models (User, Transaction)
├── public/           # Frontend UI (index.html, styles.css, script.js)
├── routes/           # API routes
├── schreenshot_loom/ # Demo screenshots and Loom recordings
├── utils/            # Cloudinary and token helpers
├── validators/       # Zod schemas
├── app.js            # Express app setup
└── index.js          # Server entry point
```

## Deployment (Render)

1. Create a **Web Service** on Render and connect this repository.
2. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
3. Add the environment variables above, with `NODE_ENV=production`. Render sets `PORT` automatically.
4. In MongoDB Atlas, open **Network Access** and allow Render's outbound IP addresses.
5. Deploy.

### Checklist

- [x] Git initialization
- [x] MongoDB Atlas
- [x] Environment variables
- [x] `.gitignore`
- [x] Render deployment
- [x] Admin overview route (bonus)

## Author

**Eng Olyan** ([GitHub](https://github.com/IsmailOlyan))

## License

ISC
