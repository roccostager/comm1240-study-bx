# bx-node
A barebones backend API to handle secure user authentication. This repository acts as a *boilerplate template* for **backend project structure** and **authentication implementation**.

> **Important Information:** This repository has a **co-repository** for its frontend.  
> The co-repository link is: https://github.com/roccostager/fx-react  
> _The project will (obviously) not work without a frontend._

## Features
This repository includes boilderplate for an Express backend. It has authentication pre-implemented (_designed to be paired with its co-repositoryy, though can function with a custom frontend_). Some features included in this template are:

- **Express server** for API endpoints.
- PostgreSQL database with **Prisma ORM**.
- Email verification using **nodemailer** and **EJS** for templating.
- Rate limiting using **express-rate-limit**.
- Safe password handling using **bcrypt hashing**.
- Use of **jwt access tokens**, and long-term **HTTP-only header cookies for secure refresh tokens**.

### Future Features
Some features in consideration for future implementation are:

- **GitHub actions workflows** to quickly deploy to the cloud.
- **Improvements to refresh token handling** for more secure and consistent token rotation: in particular, safeguards to stop refresh token duplication.
- Security logic using **refresh token chaining** to detect and prevent malicious users when they use expired refresh tokens.
- Regular **database cleaning** to remove duplicate data after long time periods (30 days), in particular in database Session table.
- Integrating a **SMTP server** for real verification emails. (_Most likely, AWS simple email service._)
- Security testing.
- Payment integration.

## Setup Instructions
1. Run `npm install` to install package dependencies.
2. Start a PostgreSQL server, using `psql` and `\c` to connect to your database.
3. Ensure you enter the valid credentials into `.env`. This is important to satisfy **CORS** and connect to your database.
4. To start a dev server, use `npm run dev`.