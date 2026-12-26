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

## Build 2: Login ও role
1. `.env`-এ BETTER_AUTH_SECRET, BETTER_AUTH_URL, ADMIN_EMAIL, ADMIN_PASSWORD যোগ করুন।
   Secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
2. `npm install`, `npm run db:migrate`, `npm run create-admin`
3. `npm run dev` দিয়ে `/login` এ যান।
4. Render env-এ BETTER_AUTH_SECRET ও BETTER_AUTH_URL (আপনার https://...onrender.com) যোগ করুন।

## Build 3: Product ও stock
`.env` ও Render-এ CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET যোগ করুন, তারপর `npm install && npm run db:migrate`। `/admin/products` > category > product > ছবি, তারপর `/admin/stock`।

## Build 4
`npm run db:migrate`। ক্রম: Suppliers and materials > Purchases > Production (order > material > stage > finish)। নতুন env নেই।

## Build 5: Store ও order
`npm run db:migrate`। Delivery charge: SHIPPING_DHAKA, SHIPPING_OUTSIDE (env)। Order: `/admin/orders`।

## Build 6: POS ও customer
`npm run db:migrate`। `/pos` (barcode product page থেকে দিন), `/admin/customers`। নতুন env নেই।
