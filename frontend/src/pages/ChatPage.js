import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { getInitials, timeAgo } from '../utils/helpers';
import toast from 'react-hot-toast';
import './ChatPage.css';

const ChatPage = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const location = useLocation();
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);

  // Load conversations
  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/chat/conversations');
        setConversations(data);

        // If routed with a matchId, auto-select
        if (location.state?.matchId) {
          const conv = data.find((c) => c.matchId === location.state.matchId);
          if (conv) setActiveConv(conv);
          else if (location.state?.user) {
            // conversation was just created, refetch
            setTimeout(async () => {
              const { data: d2 } = await api.get('/chat/conversations');
              setConversations(d2);
              const c2 = d2.find((c) => c.matchId === location.state.matchId);
              if (c2) setActiveConv(c2);
            }, 500);
          }
        }
      } catch (err) {
        toast.error('Failed to load conversations');
      } finally {
        setLoadingConvs(false);
      }
    };
    load();
  }, [location.state]);

  // Load messages on active conversation
  useEffect(() => {
    if (!activeConv) return;
    const load = async () => {
      setLoadingMsgs(true);
      try {
        const { data } = await api.get(`/chat/${activeConv.matchId}`);
        setMessages(data);
      } catch (err) {
        toast.error('Failed to load messages');
      } finally {
        setLoadingMsgs(false);
      }
    };
    load();

    // Join socket room
    if (socket) {
      socket.emit('chat:join', activeConv.matchId);
    }
  }, [activeConv, socket]);

  // Socket listeners
  useEffect(() => {
    if (!socket) return;

    socket.on('chat:message', (msg) => {
      if (activeConv && msg.match === activeConv.matchId) {
        setMessages((prev) => {
          const exists = prev.some((m) => m._id === msg._id);
          return exists ? prev : [...prev, msg];
        });
        setTypingUser(null);
      }
    });

    socket.on('chat:typing', ({ userId, name, isTyping }) => {
      if (userId !== user?._id) {
        setTypingUser(isTyping ? name : null);
      }
    });

    socket.on('chat:notification', ({ from, matchId, preview }) => {
      if (!activeConv || activeConv.matchId !== matchId) {
        toast(`💬 ${from}: ${preview}`);
      }
    });

    return () => {
      socket.off('chat:message');
      socket.off('chat:typing');
      socket.off('chat:notification');
    };
  }, [socket, activeConv, user]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const sendMessage = async () => {
    if (!input.trim() || !activeConv || sending) return;
    const content = input.trim();
    setInput('');
    setSending(true);

    // Optimistic update
    const optimistic = {
      _id: `temp-${Date.now()}`,
      match: activeConv.matchId,
      sender: { _id: user._id, name: user.name },
      receiver: activeConv.otherUser,
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      if (socket?.connected) {
        socket.emit('chat:message', {
          matchId: activeConv.matchId,
          receiverId: activeConv.otherUser._id,
          content,
        });
        // Remove optimistic after real message arrives
        setTimeout(() => {
          setMessages((prev) => prev.filter((m) => !m._id.startsWith('temp-')));
        }, 200);
      } else {
        // Fallback to HTTP
        const { data } = await api.post('/chat/send', {
          matchId: activeConv.matchId,
          receiverId: activeConv.otherUser._id,
          content,
        });
        setMessages((prev) => [...prev.filter((m) => !m._id.startsWith('temp-')), data]);
      }
    } catch (err) {
      toast.error('Failed to send');
      setMessages((prev) => prev.filter((m) => m._id !== optimistic._id));
    } finally {
      setSending(false);
    }
  };

  const handleTyping = (e) => {
    setInput(e.target.value);
    if (!socket || !activeConv) return;

    if (!typing) {
      setTyping(true);
      socket.emit('chat:typing', { matchId: activeConv.matchId, isTyping: true });
    }
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      setTyping(false);
      socket.emit('chat:typing', { matchId: activeConv.matchId, isTyping: false });
    }, 1500);
  };

  const isMine = (msg) =>
    msg.sender?._id === user?._id || msg.sender === user?._id;

  return (
    <div className="chat-page">
      {/* Sidebar */}
      <div className="chat-sidebar">
        <div className="chat-sidebar-header">
          <h2>Messages</h2>
        </div>
        {loadingConvs ? (
          <div className="chat-loading"><div className="spinner" /></div>
        ) : conversations.length === 0 ? (
          <div className="chat-empty">
            <p>No conversations yet</p>
            <a href="/matches" className="btn btn-primary btn-sm">Find matches</a>
          </div>
        ) : (
          <div className="conv-list">
            {conversations.map((conv) => (
              <div
                key={conv.matchId}
                className={`conv-item ${activeConv?.matchId === conv.matchId ? 'active' : ''}`}
                onClick={() => setActiveConv(conv)}
              >
                <div style={{ position: 'relative' }}>
                  <div className="avatar" style={{ width: 42, height: 42, fontSize: 15 }}>
                    {getInitials(conv.otherUser?.name)}
                  </div>
                  {conv.otherUser?.isOnline && <span className="online-dot" />}
                </div>
                <div className="conv-info">
                  <div className="conv-name">{conv.otherUser?.name}</div>
                  <div className="conv-preview">
                    {conv.lastMessage
                      ? `${conv.lastMessage.sender?.name === user?.name ? 'You: ' : ''}${conv.lastMessage.content.substring(0, 40)}`
                      : 'Say hello!'}
                  </div>
                </div>
                {conv.unreadCount > 0 && (
                  <span className="unread-badge">{conv.unreadCount}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chat area */}
      <div className="chat-main">
        {!activeConv ? (
          <div className="chat-placeholder">
            <div className="chat-placeholder-icon">💬</div>
            <h3>Select a conversation</h3>
            <p>Choose a match to start chatting and arrange a skill swap session.</p>
          </div>
        ) : (
          <>
            <div className="chat-topbar">
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <div className="avatar" style={{ width: 40, height: 40, fontSize: 15 }}>
                  {getInitials(activeConv.otherUser?.name)}
                </div>
                {activeConv.otherUser?.isOnline && <span className="online-dot" />}
              </div>
              <div>
                <div className="chat-topbar-name">{activeConv.otherUser?.name}</div>
                <div className="chat-topbar-status">
                  {typingUser ? `${typingUser} is typing...` : activeConv.otherUser?.isOnline ? 'Online' : 'Offline'}
                </div>
              </div>
            </div>

            <div className="messages-area">
              {loadingMsgs ? (
                <div className="chat-loading"><div className="spinner" /></div>
              ) : messages.length === 0 ? (
                <div className="chat-empty">
                  <p>👋 Say hello and arrange your skill swap!</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg._id} className={`msg-row ${isMine(msg) ? 'mine' : 'theirs'}`}>
                    {!isMine(msg) && (
                      <div className="avatar msg-avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
                        {getInitials(msg.sender?.name)}
                      </div>
                    )}
                    <div className="msg-bubble">
                      <div className="msg-content">{msg.content}</div>
                      <div className="msg-time">{timeAgo(msg.createdAt)}</div>
                    </div>
                  </div>
                ))
              )}
              {typingUser && (
                <div className="msg-row theirs">
                  <div className="avatar msg-avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
                    {getInitials(typingUser)}
                  </div>
                  <div className="msg-bubble typing-bubble">
                    <span /><span /><span />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-area">
              <input
                className="form-input"
                placeholder="Type a message..."
                value={input}
                onChange={handleTyping}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
                style={{ flex: 1, borderRadius: '100px' }}
              />
              <button className="btn btn-primary" onClick={sendMessage} disabled={sending || !input.trim()}>
                Send ↑
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
