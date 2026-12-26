# Clothing ERP - Build 1

## ১. Neon
Project তৈরি করুন। `.env.example` কপি করে `.env` বানান। DATABASE_URL = pooled string, DIRECT_URL = direct string।

## ২. Local (Node 24 LTS)
    npm install
    npm run db:migrate
    npm run dev
`/api/health` এ `{"ok":true,"db":true}` দেখাবে। Data যোগ করতে: `npm run db:studio`
(stock সরাসরি StockLevel টেবিলে edit করবেন না, পরের build-এ stock screen আসবে)

## ৩. GitHub
    git init -b main
    git add .
    git commit -m "feat: project setup and catalog schema"
    git remote add origin https://github.com/USERNAME/clothing-erp.git
    git push -u origin main
    git checkout -b development
    git push -u origin development

## ৪. Render (New > Web Service)
- Build: `npm install --include=dev && npm run db:migrate && npm run build`
- Start: `npm start`
- Health check path: `/api/health`
- Env: `DATABASE_URL`, `DIRECT_URL`, `NODE_VERSION=24`
