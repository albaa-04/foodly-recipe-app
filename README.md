# Foodly — Recipe Sharing Web Application

A full-stack recipe sharing web application built with **Node.js**, **Express**, **EJS**, **Passport.js**, and **SQLite**. Users can browse and search recipes by category, create accounts, publish new recipes with image uploads, bookmark favorites, and post comments, with role-based access control for administrators.

## Features

- **User Authentication & Authorization:** Registration and login with `Passport.js` (Local Strategy), password hashing via `bcrypt`, session management, and role-based middleware (`utente` / `admin`).
- **Recipe Management:** Browse recipes by category, view full recipe details, publish new recipes with image uploads (`Multer`), and delete own recipes.
- **Search & Filtering:** Full recipe search across titles and ingredients.
- **Community & Personalization:** Add/remove favorite recipes, comment on recipes, and edit personal user profiles.
- **Admin Moderation:** Administrators can moderate and remove user comments.
- **Clean Architecture:** Modular separation across `routes/`, `dao/` (Data Access Objects), `middleware/`, `config/`, and `views/`.

## Tech Stack

- **Backend:** Node.js (ESM), Express 5, Passport.js, bcrypt, Multer, express-validator
- **Database:** SQLite (`sqlite` + `sqlite3`) with relational schema and foreign key constraints
- **Frontend:** EJS templates, Bootstrap 5, Bootstrap Icons, Vanilla JavaScript (client-side validation & interactivity)

## Project Structure

```text
foodly-recipe-app/
├── config/
│   ├── initDb.js          # SQLite schema initialization
│   └── passport.js        # Passport LocalStrategy configuration
├── dao/
│   ├── RicettaDAO.js      # Recipe, comment, and favorites data access
│   └── UtenteDAO.js       # User data access
├── middleware/
│   └── auth.js            # Authentication & admin role guards
├── public/
│   ├── css/               # Custom stylesheets
│   ├── images/            # Recipe and UI images
│   └── js/                # Client-side scripts & form validation
├── routes/
│   ├── admin.js           # Admin moderation routes
│   ├── auth.js            # Registration, login, logout
│   ├── public.js          # Home, categories, recipe details
│   ├── ricerca.js         # Search routes
│   └── user.js            # Profile, create/delete recipes, comments, favorites
├── views/                 # EJS templates and partials
├── db.js                  # SQLite connection helper
├── seed.js                # Database initialization and sample data seeder
├── server.js              # Application entry point
└── .env.example           # Example environment variables
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm

### Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/foodly-recipe-app.git
   cd foodly-recipe-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional)**
   ```bash
   cp .env.example .env
   ```
   *(The app runs out of the box on port `3000` with sensible development defaults if `.env` is not configured.)*

4. **Initialize and seed the database**
   ```bash
   npm run seed
   ```

5. **Start the server**
   ```bash
   npm start
   ```

6. Open your browser at `http://localhost:3000`.

## Demo Credentials

After running `npm run seed`, you can log in using the following sample accounts:

| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** | `chefAdmin` | `Password123!` |
| **Standard User** | `mario_rossi` | `Password123!` |
