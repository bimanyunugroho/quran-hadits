.PHONY: up down build logs seed shell-api shell-db restart clean

up:
	docker compose up -d

down:
	docker compose down

build:
	docker compose build --no-cache

logs:
	docker compose logs -f

seed:
	docker compose exec backend node src/migrations/seed.js

shell-api:
	docker compose exec backend sh

shell-db:
	docker compose exec postgres psql -U postgres -d quran_hadits

restart:
	docker compose restart

clean:
	docker compose down -v --remove-orphans

dev-backend:
	cd backend && npm install && npm run dev

dev-frontend:
	cd frontend && npm install && npm start

install:
	cd backend && npm install
	cd frontend && npm install
