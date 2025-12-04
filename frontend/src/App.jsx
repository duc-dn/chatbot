import { useState, useEffect, useRef } from 'react'
import './App.css'
import ChatMessage from './components/ChatMessage'
import ChatInput from './components/ChatInput'

function App() {
  const [messages, setMessages] = useState([])
  const [ws, setWs] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Connect to WebSocket
    const websocket = new WebSocket('ws://localhost:8000/ws/chat')
    
    websocket.onopen = () => {
      console.log('WebSocket connected')
      setIsConnected(true)
    }
    
    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data)
      setMessages(prev => [...prev, {
        type: data.type,
        message: data.message,
        timestamp: data.timestamp
      }])
    }
    
    websocket.onerror = (error) => {
      console.error('WebSocket error:', error)
      setIsConnected(false)
    }
    
    websocket.onclose = () => {
      console.log('WebSocket disconnected')
      setIsConnected(false)
    }
    
    setWs(websocket)
    
    return () => {
      websocket.close()
    }
  }, [])

  const sendMessage = (message) => {
    if (ws && ws.readyState === WebSocket.OPEN && message.trim()) {
      // Add user message to UI
      setMessages(prev => [...prev, {
        type: 'user',
        message: message,
        timestamp: new Date().toISOString()
      }])
      
      // Send to server
      ws.send(JSON.stringify({
        message: message,
        timestamp: new Date().toISOString()
      }))
    }
  }

  return (
    <div className="app">
      <div className="chat-container">
        <div className="chat-header">
          <div className="header-content">
            <div className="bot-avatar">
              <span>🤖</span>
            </div>
            <div className="header-info">
              <h1>ChatBot AI</h1>
              <p className={`status ${isConnected ? 'connected' : 'disconnected'}`}>
                {isConnected ? '● Online' : '○ Offline'}
              </p>
            </div>
          </div>
        </div>
        
        <div className="messages-container">
          {messages.map((msg, index) => (
            <ChatMessage
              key={index}
              type={msg.type}
              message={msg.message}
              timestamp={msg.timestamp}
            />
          ))}
          <div ref={messagesEndRef} />
        </div>
        
        <ChatInput onSend={sendMessage} disabled={!isConnected} />
      </div>
    </div>
  )
}

export default App
