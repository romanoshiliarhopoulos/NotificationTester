.PHONY: dev build deploy logs env setup help

## Start local dev server
dev:
	npm run dev

## Build for production locally
build:
	npm run build

## Deploy to Vercel production
deploy:
	vercel --prod

## Preview deploy (staging URL, doesn't affect production)
preview:
	vercel

## Tail live production logs
logs:
	vercel logs https://notification-tester.vercel.app --follow

## List all environment variables on Vercel
env:
	vercel env ls

## Pull Vercel env vars into .env.local
env-pull:
	vercel env pull .env.local

## Generate new VAPID keys (run once, then update env vars)
vapid:
	node scripts/generate-vapid-keys.js

## First-time setup: install deps + generate VAPID keys + copy env template
setup:
	npm install
	cp -n .env.local.example .env.local || true
	node scripts/generate-vapid-keys.js

## Open the live app in browser
open:
	open https://notification-tester.vercel.app

## Open admin panel in browser
admin:
	open https://notification-tester.vercel.app/admin

## Show this help
help:
	@echo ""
	@echo "  make setup       First-time setup (install + generate VAPID keys)"
	@echo "  make dev         Run local dev server at localhost:3000"
	@echo "  make build       Build for production"
	@echo "  make deploy      Deploy to Vercel production"
	@echo "  make preview     Deploy to a staging URL (no prod change)"
	@echo "  make logs        Tail live production logs"
	@echo "  make env         List Vercel environment variables"
	@echo "  make env-pull    Pull Vercel env vars into .env.local"
	@echo "  make vapid       Generate new VAPID keys"
	@echo "  make open        Open live app in browser"
	@echo "  make admin       Open admin panel in browser"
	@echo ""
