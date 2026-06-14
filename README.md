# LeadFlow CRM

## Español

LeadFlow CRM es una app SaaS bilingüe para emprendedores online que venden por WhatsApp o Instagram. Permite registrar leads, moverlos por un pipeline comercial, crear seguimientos, abrir WhatsApp con mensajes preparados y revisar métricas básicas del negocio.

### Stack

- Backend: FastAPI, SQLAlchemy, JWT
- Frontend: React, TypeScript, Vite
- Base de datos: PostgreSQL
- Infraestructura local: Docker Compose

### Ejecutar con Docker

```bash
docker compose up --build
```

Servicios:

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- API docs: http://localhost:8000/docs

### Ejecutar backend local

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Ejecutar frontend local

```bash
cd frontend
npm install
npm run dev
```

### Pruebas backend

```bash
cd backend
pytest
```

## English

LeadFlow CRM is a bilingual SaaS app for online entrepreneurs selling through WhatsApp or Instagram. It helps users register leads, move them across a sales pipeline, create follow-ups, open WhatsApp with prepared messages, and review basic business metrics.

### Stack

- Backend: FastAPI, SQLAlchemy, JWT
- Frontend: React, TypeScript, Vite
- Database: PostgreSQL
- Local infrastructure: Docker Compose

### Run with Docker

```bash
docker compose up --build
```

Services:

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- API docs: http://localhost:8000/docs

### Backend tests

```bash
cd backend
pytest
```
