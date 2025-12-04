from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import json
from datetime import datetime

app = FastAPI(title="Chatbot API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

manager = ConnectionManager()

def generate_bot_response(user_message: str) -> str:
    """Generate a simple bot response based on user input"""
    message_lower = user_message.lower()
    
    # Simple response logic
    if "xin chào" in message_lower or "hello" in message_lower or "hi" in message_lower:
        return "Xin chào! Tôi là chatbot của bạn. Tôi có thể giúp gì cho bạn?"
    elif "tên" in message_lower and "gì" in message_lower:
        return "Tôi là ChatBot AI, trợ lý ảo của bạn!"
    elif "khỏe" in message_lower or "how are you" in message_lower:
        return "Tôi vẫn ổn, cảm ơn bạn! Bạn thì sao?"
    elif "cảm ơn" in message_lower or "thank" in message_lower:
        return "Không có gì! Tôi luôn sẵn sàng giúp đỡ bạn."
    elif "bye" in message_lower or "tạm biệt" in message_lower:
        return "Tạm biệt! Hẹn gặp lại bạn!"
    elif "giúp" in message_lower or "help" in message_lower:
        return "Tôi có thể trò chuyện với bạn và trả lời các câu hỏi đơn giản. Hãy thử hỏi tôi bất cứ điều gì!"
    else:
        return f"Tôi đã nhận được tin nhắn của bạn: '{user_message}'. Đây là phản hồi tự động từ chatbot!"

@app.get("/")
async def root():
    return {"message": "Chatbot API is running", "status": "active"}

@app.websocket("/ws/chat")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    
    # Send welcome message
    welcome_msg = {
        "type": "bot",
        "message": "Xin chào! Tôi là chatbot của bạn. Bạn cần giúp gì?",
        "timestamp": datetime.now().isoformat()
    }
    await manager.send_personal_message(json.dumps(welcome_msg), websocket)
    
    try:
        while True:
            # Receive message from client
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            # Generate bot response
            bot_response = generate_bot_response(message_data.get("message", ""))
            
            # Send response back
            response = {
                "type": "bot",
                "message": bot_response,
                "timestamp": datetime.now().isoformat()
            }
            await manager.send_personal_message(json.dumps(response), websocket)
            
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"Error: {e}")
        manager.disconnect(websocket)
