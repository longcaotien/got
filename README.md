# Góc Ôn Tập | Lớp 11

Web ôn tập Sinh học, Vật lý và Hóa học lớp 11 (Next.js 16 + React 19 + Tailwind 4 + Drizzle/PostgreSQL).

## Chạy local

```bash
npm install
echo 'DATABASE_URL=postgres://user:pass@host:5432/dbname' > .env
npm run dev
```

## Lưu ý triển khai

Ứng dụng dùng server actions và PostgreSQL (`DATABASE_URL`), nên **không chạy được trên GitHub Pages** (chỉ host file tĩnh). Có thể triển khai trên Vercel, Render, Railway... và đặt biến môi trường `DATABASE_URL`.
