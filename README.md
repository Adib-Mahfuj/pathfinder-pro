# PathFinder Pro 

**[Live Demo](https://pathfinder-pro-flax.vercel.app/)**

An interactive pathfinding visualizer. Draw walls, generate mazes and watch **A\***, **Dijkstra** and **BFS** search for the shortest path. Log in to save your mazes and keep a history of your runs.

![Demo](docs/screenshots/demo.gif)

## Features
- Interactive 20×40 grid: draw and erase walls, drag the start and end nodes
- Three algorithms: A\*, Dijkstra, Breadth-First Search
- Animated search: visited nodes first, then the shortest path
- Maze generator (Recursive Division) and random walls
- Adjustable animation speed
- User accounts with JWT authentication (register, login, persistent session)
- Save, load and delete your own mazes
- Run history with per-algorithm statistics

## Tech Stack
| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router |
| Backend | Java 21, Spring Boot, Spring Security, Spring Data JPA |
| Auth | JWT (JJWT), BCrypt password hashing |
| Database | MySQL |
| Tooling | Docker Compose, Vitest |

## Architecture
```mermaid
flowchart LR
  A[React app] -->|REST + JWT| B[Spring Boot API]
  B --> C[(MySQL)]
```
The algorithms run in the browser. The backend stores users, saved mazes and run history, and every record belongs to one user.

## Algorithms
| Algorithm | Idea | Shortest path on this grid |
|---|---|---|
| BFS | Expands level by level in all directions | Yes |
| Dijkstra | Always expands the closest node (all steps cost 1 here, so it behaves like BFS) | Yes |
| A\* | Uses a Manhattan-distance heuristic to move toward the end | Yes, and it usually visits far fewer nodes |

On an empty grid, A\* visits 24 nodes where BFS and Dijkstra visit 540.

## Run with Docker (recommended)
```bash
cp .env.example .env     # then set your own values
docker compose up --build
```
Open http://localhost:3000

## Run manually
**1. Database**
```sql
CREATE DATABASE pathfinder_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
**2. Backend** (Java 21)

Copy `backend/src/main/resources/application-local.properties.example` to `application-local.properties` and set your MySQL password and a JWT secret of at least 40 random characters.
```bash
cd backend
./mvnw spring-boot:run
```
**3. Frontend** (Node 20+)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## API
All endpoints except `/api/health`, `/api/auth/register` and `/api/auth/login` need the header `Authorization: Bearer <token>`.

| Method | URL | Description |
|---|---|---|
| GET | /api/health | Health check |
| POST | /api/auth/register | Create an account |
| POST | /api/auth/login | Log in and get a token |
| GET | /api/auth/me | Current user |
| POST | /api/mazes | Save a maze |
| GET | /api/mazes | List my mazes |
| GET | /api/mazes/{id} | Load one of my mazes |
| DELETE | /api/mazes/{id} | Delete one of my mazes |
| POST | /api/runs | Save an algorithm run |
| GET | /api/runs | My latest 50 runs |

## Project Structure
```
pathfinder-pro/
├── frontend/   React app (components, pages, algorithms, services)
├── backend/    Spring Boot API (controller, service, repository, entity, security)
├── docs/       Screenshots
└── docker-compose.yml
```

## Tests
```bash
cd frontend
npm test
```

## Author
**Adib Mahfuj**
- GitHub: [Adib-Mahfuj](https://github.com/Adib-Mahfuj)
- LinkedIn: [adibmahfuj](https://www.linkedin.com/in/adibmahfuj)

## Possible Improvements
- Weighted nodes, where Dijkstra and BFS finally differ
- Diagonal movement and more algorithms (Greedy Best-First, Bidirectional BFS)
- Touch support for mobile
- Database migrations with Flyway instead of `ddl-auto=update`
- Refresh tokens and httpOnly cookies instead of localStorage
- Backend tests and a GitHub Actions pipeline