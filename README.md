# RoktoSheba — Blood Donation Management System

A full-stack web app that connects blood requests with eligible donors. Register donors, post blood requests, find compatible matches in the same district and keep a record of every donation.

![.NET](https://img.shields.io/badge/.NET-10-512BD4)
![Angular](https://img.shields.io/badge/Angular-22-DD0031)
![SQL Server](https://img.shields.io/badge/SQL%20Server-LocalDB-CC2927)

## Features

- Manage donors, blood requests and donations (create, view, edit, delete)
- Donor matching by blood compatibility, eligibility and district
- Request status (`Open`, `Fulfilled`, `Cancelled`) updates based on recorded donations
- Urgent flag for blood requests
- Photo upload (JPG, PNG or WebP, up to 2 MB)
- Validation for Bangladeshi mobile numbers and donation rules

## Business Rules

A donor is eligible when all of these are true:

- Marked as available
- Aged 18 to 60
- Weighs at least 50 kg
- At least 120 days apart from any other donation

Additional rules:

- Red cell compatibility (ABO and Rh) is checked before a donation is saved
- Each donation counts as one bag toward a request
- A donation date cannot be in the future
- Donors and requests with donation records cannot be deleted
- Blood group cannot be changed after a donation

> These are application rules, not medical advice. Final donor screening and cross-matching must be done by qualified medical staff.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 22 (standalone components, signals, reactive forms), Angular Material |
| Backend | ASP.NET Core Web API (.NET 10) |
| Data access | Entity Framework Core 10, repository pattern |
| Database | SQL Server (LocalDB by default) |
| API docs | OpenAPI + Swagger UI |

## Architecture

The backend is split into four layers:

```
RoktoSheba/
├── API/              # Controllers, startup, uploaded files
├── Application/      # Services, business rules, DTOs, interfaces
├── Domain/           # Entities and enums
└── Infrastructure/   # DbContext, repository, file storage

rokto-web/
└── src/app/
    ├── core/         # API services, models, shared UI imports
    ├── donors/
    ├── requests/
    ├── donations/
    └── pipes/        # Blood group display (A+, O−)
```

## Getting Started

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) (a version supported by Angular 22) and npm
- SQL Server LocalDB or any SQL Server instance

### 1. Clone the repository

```bash
git clone https://github.com/USERNAME/REPO-NAME.git
cd REPO-NAME
```

### 2. Run the backend

```bash
cd RoktoSheba/API
dotnet run
```

- API: `http://localhost:5000`
- Swagger UI: `http://localhost:5000/swagger` (Development only)

The database is created automatically on first run. To use another SQL Server, edit `ConnectionStrings:Default` in `appsettings.json`.

### 3. Run the frontend

In a second terminal, from the repository root:

```bash
cd rokto-web
npm install
npm start
```

Open `http://localhost:4200`.

## API Reference

`{resource}` is `donors`, `blood-requests` or `donations`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/{resource}` | List records |
| `GET` | `/api/{resource}/{id}` | Get one record |
| `POST` | `/api/{resource}` | Create a record |
| `PUT` | `/api/{resource}/{id}` | Update a record |
| `DELETE` | `/api/{resource}/{id}` | Delete a record |
| `GET` | `/api/donors?group={group}&district={district}` | Filter donors |
| `GET` | `/api/blood-requests/{id}/matches` | Find matching donors |

`POST` and `PUT` use `multipart/form-data`. The optional image field is `photo`.

Blood group values: `APositive`, `ANegative`, `BPositive`, `BNegative`, `ABPositive`, `ABNegative`, `OPositive`, `ONegative`.


