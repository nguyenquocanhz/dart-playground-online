# Dart Playground Online

Editor Dart chạy trên trình duyệt (React + Vite + Tailwind + Monaco). Gửi mã nguồn đến **dart-services** để `format`, `analyze`, và `compile` sang JavaScript, sau đó chạy trong iframe kèm console.

> Lý tưởng để học Dart nhanh, share snippet, hoặc demo thuật toán. Không phụ thuộc DartPad embed.

## Demo local

```bash
# Node 18+
npm i
npm run dev
# mở http://localhost:5173
```

## Build

```bash
npm run build
npm run preview
```

## Cấu hình Backend

Mặc định dùng: `https://dart-services.appspot.com/api/dartservices/v2` (public). Để ổn định hơn, bạn có thể **tự host** server `dart_services` (dự án con trong repo dart-lang/dart-pad) rồi đổi URL trong **Settings** (nút ⚙️ trên thanh công cụ).

Server này export các endpoint:
- `POST /format` → trả về code đã format
- `POST /analyze` → trả về issues (warning/error)
- `POST /compileDDC` → compile bằng DDC (nhanh; dev)
- `POST /compile` → compile dart2js (fallback)

> Nếu gặp CORS/5xx khi gọi public backend, đó là bình thường vì hạn mức. Hãy tự host hoặc đặt proxy của bạn.

## Thư mục

```
.
├── public/
├── src/
│   ├── components/ui/   # các UI atoms tối giản (Button, Card, Tabs, Dialog, Input)
│   ├── lib/utils.ts     # hàm cn()
│   ├── App.tsx          # Playground chính
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tailwind.config.ts
├── postcss.config.js
├── tsconfig*.json
└── vite.config.ts
```

## Ghi chú kỹ thuật

- `@monaco-editor/react` tích hợp monaco ổn định với Vite.
- Console của chương trình Dart được forward từ iframe ra panel bằng `postMessage` (đã wrap `console.*`).
- API shape của `dart_services` có thể trả `result` hoặc `js`; app đã handle cả hai.
- Style UI dùng Tailwind, components dạng **shadcn-like** nhưng **không cần** generate — đã viết tay tối giản.

## License
[MIT](./LICENSE)

## Deploy lên GitHub Pages (auto)

1. Tạo repo mới trên GitHub (ví dụ: `dart-playground-online`), set **Default branch = main**.
2. Push mã nguồn:
   ```bash
   git init
   git add .
   git commit -m "init"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo>.git
   git push -u origin main
   ```
3. Vào **Settings → Pages**:
   - Phần **Build and deployment** chọn **Source: GitHub Actions** (nếu chưa).
4. Actions `Deploy to GitHub Pages` sẽ tự chạy khi push lên `main`. Sau khi xong, link sẽ là:
   ```
   https://<your-username>.github.io/<repo>/
   ```

> Workflow đã set `VITE_BASE` = `/<repo>/` nên asset path chuẩn cho Pages.
