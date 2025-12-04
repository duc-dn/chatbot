import React from 'react'
import './ChatMessage.css'

function ChatMessage({ type, message, timestamp }) {
    const formatTime = (isoString) => {
        const date = new Date(isoString)
        return date.toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    return (
        <div className={`message-wrapper ${type}`}>
            <div className={`message ${type}`}>
                {type === 'bot' && (
                    <div className="message-avatar">🤖</div>
                )}
                <div className="message-content">
                    <p>{message}</p>
                    <span className="message-time">{formatTime(timestamp)}</span>
                </div>
                {type === 'user' && (
                    <div className="message-avatar user-avatar">👤</div>
                )}
            </div>
        </div>
    )
}

export default ChatMessage
