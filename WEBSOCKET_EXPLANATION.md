# 🔌 WebSocket trong Chatbot - Giải thích chi tiết

## 📚 Mục lục
1. [WebSocket là gì?](#websocket-là-gì)
2. [Tại sao dùng WebSocket cho Chatbot?](#tại-sao-dùng-websocket-cho-chatbot)
3. [Kiến trúc tổng quan](#kiến-trúc-tổng-quan)
4. [Luồng kết nối WebSocket](#luồng-kết-nối-websocket)
5. [Luồng gửi/nhận tin nhắn](#luồng-gửinhận-tin-nhắn)
6. [Cài đặt Backend (FastAPI)](#cài-đặt-backend-fastapi)
7. [Cài đặt Frontend (React)](#cài-đặt-frontend-react)
8. [Xử lý lỗi và ngắt kết nối](#xử-lý-lỗi-và-ngắt-kết-nối)

---

## WebSocket là gì?

WebSocket là một **giao thức truyền thông hai chiều (full-duplex)** qua một kết nối TCP duy nhất. Khác với HTTP truyền thống (request-response), WebSocket cho phép:

- ✅ **Giao tiếp hai chiều**: Server và Client đều có thể gửi dữ liệu bất cứ lúc nào
- ✅ **Real-time**: Độ trễ thấp, phù hợp cho chat, gaming, live updates
- ✅ **Hiệu quả**: Một kết nối duy nhất, không cần tạo connection mới liên tục
- ✅ **Persistent Connection**: Kết nối được duy trì lâu dài

### So sánh HTTP vs WebSocket

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    
    Note over C,S: HTTP - Request/Response Pattern
    C->>S: Request 1 (Establish Connection)
    S->>C: Response 1
    Note over C,S: Connection Closed
    
    C->>S: Request 2 (New Connection)
    S->>C: Response 2
    Note over C,S: Connection Closed
    
    Note over C,S: WebSocket - Persistent Connection
    C->>S: Handshake Request
    S->>C: Handshake Response
    Note over C,S: Connection Established
    
    S-->>C: Message 1
    C-->>S: Message 2
    S-->>C: Message 3
    C-->>S: Message 4
    Note over C,S: Connection Stays Open
```

---

## Tại sao dùng WebSocket cho Chatbot?

| Tính năng | HTTP Polling | WebSocket |
|-----------|-------------|-----------|
| **Real-time** | ❌ Delay 1-5s | ✅ Instant |
| **Bandwidth** | ❌ Lãng phí (nhiều request) | ✅ Tối ưu |
| **Server Load** | ❌ Cao (nhiều connection) | ✅ Thấp (1 connection) |
| **Complexity** | ❌ Phức tạp (polling logic) | ✅ Đơn giản |
| **Battery Life** | ❌ Tốn pin (mobile) | ✅ Tiết kiệm |

**Kết luận**: WebSocket là lựa chọn tối ưu cho ứng dụng chat real-time!

---

## Kiến trúc tổng quan

```mermaid
graph TB
    subgraph "Client Side - React"
        UI[UI Components]
        WS_Client[WebSocket Client]
        State[React State]
    end
    
    subgraph "Network"
        WS_Protocol[WebSocket Protocol<br/>ws://]
    end
    
    subgraph "Server Side - FastAPI"
        WS_Endpoint[WebSocket Endpoint<br/>/ws/chat]
        ConnManager[Connection Manager]
        BotLogic[Bot Response Logic]
    end
    
    UI --> State
    State --> WS_Client
    WS_Client <-->|JSON Messages| WS_Protocol
    WS_Protocol <-->|JSON Messages| WS_Endpoint
    WS_Endpoint --> ConnManager
    ConnManager --> BotLogic
    BotLogic --> ConnManager
    ConnManager --> WS_Endpoint
    
    style WS_Client fill:#4CAF50
    style WS_Endpoint fill:#2196F3
    style BotLogic fill:#FF9800
```

### Các thành phần chính:

1. **Frontend (React)**:
   - UI Components: Giao diện chat
   - WebSocket Client: Quản lý kết nối WebSocket
   - State Management: Lưu trữ messages, connection status

2. **Backend (FastAPI)**:
   - WebSocket Endpoint: Nhận kết nối từ client
   - Connection Manager: Quản lý nhiều kết nối đồng thời
   - Bot Logic: Xử lý tin nhắn và tạo response

---

## Luồng kết nối WebSocket

### 1. Quá trình Handshake

```mermaid
sequenceDiagram
    autonumber
    participant Browser as Browser/React App
    participant WS as WebSocket Client
    participant Server as FastAPI Server
    participant Manager as Connection Manager
    
    Note over Browser,Manager: Bước 1: Khởi tạo kết nối
    Browser->>WS: Tạo WebSocket instance
    WS->>Server: HTTP Upgrade Request<br/>(ws://localhost:8000/ws/chat)
    
    Note over Server: Kiểm tra request
    Server->>WS: 101 Switching Protocols
    
    Note over Browser,Manager: Bước 2: WebSocket Handshake thành công
    WS->>Server: Connection Established
    Server->>Manager: accept() và add connection
    
    Note over Browser,Manager: Bước 3: Server gửi welcome message
    Manager->>Server: Send welcome message
    Server-->>WS: JSON: {type: "bot", message: "Xin chào!"}
    WS-->>Browser: Hiển thị welcome message
    
    Note over Browser,Manager: Bước 4: Sẵn sàng nhận/gửi tin nhắn
    Browser->>Browser: Update status: "Online"
```

### 2. Chi tiết từng bước

#### **Bước 1: Client khởi tạo kết nối**

```javascript
// Frontend: App.jsx
const ws = new WebSocket('ws://localhost:8000/ws/chat');

ws.onopen = () => {
  console.log('Connected to WebSocket');
  setConnectionStatus('online');
};
```

#### **Bước 2: Server accept connection**

```python
# Backend: main.py
@app.websocket("/ws/chat")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)  # Accept và add vào danh sách
```

#### **Bước 3: Server gửi welcome message**

```python
welcome_msg = {
    "type": "bot",
    "message": "Xin chào! Tôi là chatbot của bạn.",
    "timestamp": datetime.now().isoformat()
}
await manager.send_personal_message(json.dumps(welcome_msg), websocket)
```

---

## Luồng gửi/nhận tin nhắn

```mermaid
sequenceDiagram
    autonumber
    participant User as Người dùng
    participant UI as React UI
    participant WS_C as WebSocket Client
    participant WS_S as WebSocket Server
    participant Bot as Bot Logic
    
    Note over User,Bot: User gửi tin nhắn
    User->>UI: Nhập "xin chào" và nhấn Send
    UI->>UI: Thêm message vào state (type: user)
    UI->>WS_C: ws.send(JSON)
    WS_C-->>WS_S: {message: "xin chào"}
    
    Note over WS_S,Bot: Server xử lý
    WS_S->>Bot: generate_bot_response("xin chào")
    Bot->>Bot: Phân tích message<br/>Tìm pattern match
    Bot-->>WS_S: "Xin chào! Tôi là chatbot..."
    
    Note over User,Bot: Server gửi response
    WS_S->>WS_C: {type: "bot", message: "..."}
    WS_C->>UI: onmessage event
    UI->>UI: Parse JSON và thêm vào state
    UI->>User: Hiển thị bot response với animation
```

### Phân tích chi tiết

#### **Bước 1-3: User gửi tin nhắn**

```javascript
// Frontend: ChatInput.jsx
const sendMessage = () => {
  if (!input.trim() || !ws) return;

  // Tạo message object
  const userMessage = {
    type: 'user',
    message: input,
    timestamp: new Date().toISOString()
  };

  // Thêm vào UI ngay lập tức (optimistic update)
  setMessages(prev => [...prev, userMessage]);

  // Gửi qua WebSocket
  ws.send(JSON.stringify({ message: input }));
  
  setInput('');
};
```

#### **Bước 4-6: Server xử lý và generate response**

```python
# Backend: main.py
try:
    while True:
        # Nhận message từ client
        data = await websocket.receive_text()
        message_data = json.loads(data)
        
        # Xử lý logic bot
        bot_response = generate_bot_response(message_data.get("message", ""))
        
        # Tạo response object
        response = {
            "type": "bot",
            "message": bot_response,
            "timestamp": datetime.now().isoformat()
        }
        
        # Gửi lại client
        await manager.send_personal_message(json.dumps(response), websocket)
```

#### **Bước 7-9: Client nhận và hiển thị**

```javascript
// Frontend: App.jsx
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  setMessages(prev => [...prev, {
    type: data.type,
    message: data.message,
    timestamp: data.timestamp
  }]);
  
  // Auto scroll to bottom
  setTimeout(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, 100);
};
```

---

## Cài đặt Backend (FastAPI)

### Connection Manager Pattern

```mermaid
classDiagram
    class ConnectionManager {
        -List~WebSocket~ active_connections
        +connect(websocket) async
        +disconnect(websocket)
        +send_personal_message(message, websocket) async
        +broadcast(message) async
    }
    
    class WebSocketEndpoint {
        +websocket_endpoint(websocket) async
    }
    
    class BotLogic {
        +generate_bot_response(message) string
    }
    
    WebSocketEndpoint --> ConnectionManager : uses
    WebSocketEndpoint --> BotLogic : uses
    ConnectionManager --> WebSocket : manages
```

### Code chi tiết

```python
class ConnectionManager:
    def __init__(self):
        # Lưu trữ tất cả các kết nối đang active
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        # Accept kết nối WebSocket
        await websocket.accept()
        # Thêm vào danh sách quản lý
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        # Xóa kết nối khỏi danh sách
        self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        # Gửi message cho 1 client cụ thể
        await websocket.send_text(message)

    async def broadcast(self, message: str):
        # Gửi message cho TẤT CẢ clients đang kết nối
        for connection in self.active_connections:
            await connection.send_text(message)
```

### Bot Response Logic

```python
def generate_bot_response(user_message: str) -> str:
    """
    Xử lý logic chatbot đơn giản bằng pattern matching
    
    Flow:
    1. Chuyển message về lowercase để so sánh
    2. Kiểm tra các keyword patterns
    3. Return response tương ứng
    """
    message_lower = user_message.lower()
    
    # Pattern matching với priority order
    if "xin chào" in message_lower or "hello" in message_lower:
        return "Xin chào! Tôi là chatbot của bạn. Tôi có thể giúp gì?"
    elif "tên" in message_lower and "gì" in message_lower:
        return "Tôi là ChatBot AI, trợ lý ảo của bạn!"
    # ... các patterns khác
    else:
        # Default fallback response
        return f"Tôi đã nhận được: '{user_message}'. Đây là phản hồi tự động!"
```

---

## Cài đặt Frontend (React)

### WebSocket Lifecycle trong React

```mermaid
stateDiagram-v2
    [*] --> Initializing: Component Mount
    Initializing --> Connecting: Create WebSocket
    Connecting --> Connected: onopen
    Connecting --> Error: onerror
    Connected --> Receiving: onmessage
    Receiving --> Connected: Process message
    Connected --> Disconnecting: User closes tab
    Connected --> Error: Connection lost
    Error --> Connecting: Retry
    Disconnecting --> Disconnected: onclose
    Disconnected --> [*]: Component Unmount
    
    note right of Connected
        State: "online"
        Can send/receive messages
    end note
    
    note right of Error
        State: "error"
        Show error message
    end note
    
    note right of Disconnected
        State: "offline"
        Show reconnect button
    end note
```

### Code React WebSocket Hook

```javascript
// Tích hợp WebSocket trong React Component
useEffect(() => {
  // Tạo WebSocket connection
  const websocket = new WebSocket('ws://localhost:8000/ws/chat');
  
  // Event: Kết nối thành công
  websocket.onopen = () => {
    console.log('✅ WebSocket Connected');
    setConnectionStatus('online');
    setWs(websocket);
  };

  // Event: Nhận tin nhắn từ server
  websocket.onmessage = (event) => {
    console.log('📨 Received message:', event.data);
    const data = JSON.parse(event.data);
    
    setMessages(prev => [...prev, {
      type: data.type,
      message: data.message,
      timestamp: data.timestamp
    }]);
  };

  // Event: Lỗi kết nối
  websocket.onerror = (error) => {
    console.error('❌ WebSocket Error:', error);
    setConnectionStatus('error');
  };

  // Event: Đóng kết nối
  websocket.onclose = () => {
    console.log('🔌 WebSocket Disconnected');
    setConnectionStatus('offline');
  };

  // Cleanup: Đóng connection khi component unmount
  return () => {
    websocket.close();
  };
}, []); // Empty dependency = chỉ chạy 1 lần khi mount
```

---

## Xử lý lỗi và ngắt kết nối

### Error Handling Flow

```mermaid
graph TD
    A[WebSocket Connection] --> B{Connection Status?}
    B -->|Success| C[Online State]
    B -->|Failed| D[Error State]
    B -->|Closed| E[Offline State]
    
    C --> F{Receiving Message?}
    F -->|Success| G[Process & Display]
    F -->|JSON Parse Error| H[Log Error]
    F -->|Connection Lost| D
    
    D --> I{Retry?}
    I -->|Yes| J[Reconnect Attempt]
    I -->|No| E
    
    J --> K{Max Retries?}
    K -->|No| A
    K -->|Yes| L[Show Manual Reconnect]
    
    E --> M[Show Offline Message]
    M --> N[Reconnect Button]
    N -->|User Click| A
    
    style C fill:#4CAF50
    style D fill:#f44336
    style E fill:#FF9800
```

### Backend Error Handling

```python
@app.websocket("/ws/chat")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    
    try:
        while True:
            # Nhận message
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            # Xử lý và gửi response
            bot_response = generate_bot_response(message_data.get("message", ""))
            response = {
                "type": "bot",
                "message": bot_response,
                "timestamp": datetime.now().isoformat()
            }
            await manager.send_personal_message(json.dumps(response), websocket)
            
    except WebSocketDisconnect:
        # Client ngắt kết nối bình thường
        print("Client disconnected normally")
        manager.disconnect(websocket)
        
    except json.JSONDecodeError:
        # Lỗi parse JSON
        print("Invalid JSON received")
        error_msg = {
            "type": "error",
            "message": "Invalid message format"
        }
        await manager.send_personal_message(json.dumps(error_msg), websocket)
        
    except Exception as e:
        # Lỗi không xác định
        print(f"Unexpected error: {e}")
        manager.disconnect(websocket)
```

### Frontend Error Handling

```javascript
// Retry logic với exponential backoff
const [retryCount, setRetryCount] = useState(0);
const MAX_RETRIES = 5;

const connectWebSocket = () => {
  const websocket = new WebSocket('ws://localhost:8000/ws/chat');
  
  websocket.onerror = (error) => {
    console.error('Connection error:', error);
    setConnectionStatus('error');
    
    // Auto retry với delay tăng dần
    if (retryCount < MAX_RETRIES) {
      const delay = Math.min(1000 * Math.pow(2, retryCount), 30000);
      setTimeout(() => {
        setRetryCount(prev => prev + 1);
        connectWebSocket();
      }, delay);
    }
  };
  
  websocket.onclose = () => {
    setConnectionStatus('offline');
    // Reset retry count khi đóng bình thường
    setRetryCount(0);
  };
};
```

---

## 🎯 Tổng kết

### WebSocket Message Flow - Tổng quan

```mermaid
graph LR
    subgraph Client
        A[User Input] --> B[Create Message]
        B --> C[ws.send]
        H[ws.onmessage] --> I[Update UI]
    end
    
    subgraph Network
        C --> D[WebSocket Protocol]
        G --> H
    end
    
    subgraph Server
        D --> E[Receive & Parse]
        E --> F[Bot Logic]
        F --> G[Send Response]
    end
    
    style A fill:#e3f2fd
    style F fill:#fff3e0
    style I fill:#e8f5e9
```

### Ưu điểm của cấu trúc này:

✅ **Real-time**: Giao tiếp tức thì, không delay  
✅ **Scalable**: Có thể mở rộng cho nhiều users (Connection Manager)  
✅ **Maintainable**: Code rõ ràng, dễ maintain  
✅ **Error Handling**: Xử lý lỗi comprehensive  
✅ **User Experience**: Smooth, responsive UI  

### Có thể mở rộng:

🚀 **Database Integration**: Lưu trữ chat history  
🚀 **Authentication**: Xác thực user qua JWT  
🚀 **Room/Channel**: Chat rooms cho nhiều users  
🚀 **AI Integration**: Tích hợp ChatGPT, Claude API  
🚀 **File Sharing**: Gửi ảnh, file qua WebSocket  
🚀 **Typing Indicators**: Hiển thị "đang gõ..."  
🚀 **Read Receipts**: Xác nhận đã đọc tin nhắn  

---

## 📚 Tài liệu tham khảo

- [WebSocket Protocol RFC 6455](https://tools.ietf.org/html/rfc6455)
- [FastAPI WebSocket Documentation](https://fastapi.tiangolo.com/advanced/websockets/)
- [MDN WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [React WebSocket Best Practices](https://react.dev/)

---

**📝 Document version**: 1.0  
**📅 Last updated**: 2025-12-04  
**👨‍💻 Author**: Chatbot Development Team
