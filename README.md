# วิธีการรันโปรเจกต์ (How to Run)

โปรเจกต์นี้ประกอบด้วย 2 ส่วนคือ **Backend (Node.js)** และ **Frontend (Vue.js)**
คุณต้องรันทั้ง 2 ส่วนพร้อมกัน โดยเปิด Terminal 2 หน้าต่าง

## 1. Start Backend (Server)

1. เปิด Terminal
2. เข้าไปที่โฟลเดอร์ backend:
   ```bash
   cd backend
   ```
3. ติดตั้ง dependencies (ทำครั้งแรก):
   ```bash
   npm install
   ```
4. รัน server:
   ```bash
   node server.js
   ```
   *หรือถ้าต้องการให้รีสตาร์ทเองเมื่อแก้โค้ด ให้ใช้:* `npx nodemon server.js`
   
   > Server จะรันที่: http://localhost:3000

## 2. Start Frontend (Web)

1. เปิด Terminal ใหม่ (New Terminal) **อย่าปิดอันเก่า**
2. เข้าไปที่โฟลเดอร์ frontend:
   ```bash
   cd frontend
   ```
3. ติดตั้ง dependencies (ทำครั้งแรก):
   ```bash
   npm install
   ```
4. รันเว็บ:
   ```bash
   npm run dev
   ```
5. กด `Ctrl` + `Click` ที่ Link ที่แสดงขึ้นมา (เช่น http://localhost:5173) เพื่อเปิดเว็บ
