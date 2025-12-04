# Chatbot Application

Ứng dụng chatbot đơn giản sử dụng WebSocket với FastAPI (Backend) và React (Frontend).

## 🚀 Tính năng

- ✅ Giao tiếp real-time qua WebSocket
- ✅ Giao diện đẹp mắt, hiện đại
- ✅ Responsive design
- ✅ Bot response tự động với tiếng Việt
- ✅ Animations mượt mà

## 📋 Yêu cầu

- Python 3.8+
- Node.js 18+
- npm hoặc yarn

## 🛠️ Cài đặt

### Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
```

### Frontend (React)

```bash
cd frontend
npm install
```

## ▶️ Chạy ứng dụng

### 1. Khởi động Backend

```bash
cd backend
uvicorn main:app --reload
```

Backend sẽ chạy tại: `http://localhost:8000`

### 2. Khởi động Frontend

Mở terminal mới:

```bash
cd frontend
npm run dev
```

Frontend sẽ chạy tại: `http://localhost:5173`

## 📱 Sử dụng

1. Mở trình duyệt và truy cập `http://localhost:5173`
2. Chờ kết nối WebSocket (status sẽ hiển thị "● Online")
3. Nhập tin nhắn và nhấn Enter hoặc click nút gửi
4. Chatbot sẽ tự động trả lời

## 🎨 Tính năng UI

- **Gradient Background**: Màu nền gradient đẹp mắt
- **Glassmorphism**: Hiệu ứng kính mờ hiện đại
- **Smooth Animations**: Animation mượt mà khi gửi/nhận tin nhắn
- **Responsive**: Tương thích với mọi kích thước màn hình
- **Dark Mode Ready**: Thiết kế sẵn sàng cho dark mode

## 🤖 Tùy chỉnh Bot Response

Bạn có thể tùy chỉnh logic phản hồi của bot trong file `backend/main.py`, hàm `generate_bot_response()`.

## 📝 Cấu trúc thư mục

```
chatbot/
├── backend/
│   ├── main.py              # FastAPI application
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── App.jsx          # Main app component
│   │   └── App.css          # Main styles
│   └── package.json
└── README.md
```

## 🔧 API Endpoints

- `GET /` - Health check
- `WebSocket /ws/chat` - WebSocket endpoint cho chat

## 📄 License

MIT
