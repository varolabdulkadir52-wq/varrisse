'use client';
import React, { useState, useRef, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useGameStore } from '@/lib/store';
import type { ChatMessage } from '@/lib/supabase';

interface ChatBoxProps {
  roomId: string;
}

export default function ChatBox({ roomId }: ChatBoxProps) {
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, addMessage, playerId, username } = useGameStore();

  useEffect(() => {
    // Load recent messages
    supabase
      .from('messages')
      .select('*')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })
      .limit(50)
      .then(({ data }) => {
        if (data) {
          data.forEach((msg) => addMessage(msg as ChatMessage));
        }
      });

    // Subscribe to new messages
    const channel = supabase
      .channel(`chat:${roomId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${roomId}` },
        (payload) => {
          addMessage(payload.new as ChatMessage);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    const content = input.trim();
    if (!content || !playerId || !username) return;
    setInput('');

    await supabase.from('messages').insert({
      player_id: playerId,
      username,
      content,
      room_id: roomId,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const roomMessages = messages.filter((m) => m.room_id === roomId);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        display: 'flex',
        flexDirection: 'column',
        maxHeight: isOpen ? '45%' : 44,
        transition: 'max-height 0.3s ease',
        background: 'linear-gradient(0deg, rgba(10,2,25,0.95) 0%, rgba(10,2,25,0.7) 100%)',
        backdropFilter: 'blur(8px)',
        borderTop: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      {/* Chat header / toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '10px 16px',
          background: 'none',
          border: 'none',
          color: 'rgba(255,255,255,0.7)',
          cursor: 'pointer',
          fontSize: 13,
          gap: 6,
          userSelect: 'none',
        }}
      >
        💬 Sohbet {isOpen ? '▼' : '▲'}
      </button>

      {isOpen && (
        <>
          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '4px 12px 8px',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            {roomMessages.length === 0 && (
              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12, textAlign: 'center', marginTop: 8 }}>
                Henüz mesaj yok. İlk sen yaz! 👋
              </p>
            )}
            {roomMessages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  gap: 6,
                  alignItems: 'flex-start',
                  flexDirection: msg.player_id === playerId ? 'row-reverse' : 'row',
                }}
              >
                <div
                  style={{
                    maxWidth: '75%',
                    background: msg.player_id === playerId
                      ? 'linear-gradient(135deg, #7C3AED, #9F67FF)'
                      : 'rgba(255,255,255,0.12)',
                    borderRadius: msg.player_id === playerId ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                    padding: '6px 10px',
                    fontSize: 13,
                    wordBreak: 'break-word',
                  }}
                >
                  {msg.player_id !== playerId && (
                    <span style={{ display: 'block', fontSize: 10, color: '#B388FF', marginBottom: 2, fontWeight: 600 }}>
                      {msg.username}
                    </span>
                  )}
                  <span style={{ color: '#fff' }}>{msg.content}</span>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{ display: 'flex', gap: 8, padding: '8px 12px 12px' }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Bir şey yaz..."
              maxLength={200}
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: 24,
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#fff',
                fontSize: 14,
                outline: 'none',
              }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim()}
              style={{
                padding: '10px 16px',
                borderRadius: 24,
                background: input.trim() ? 'linear-gradient(135deg, #7C3AED, #9F67FF)' : 'rgba(255,255,255,0.1)',
                border: 'none',
                color: '#fff',
                cursor: input.trim() ? 'pointer' : 'default',
                fontSize: 16,
                transition: 'all 0.15s',
              }}
              aria-label="Gönder"
            >
              ➤
            </button>
          </div>
        </>
      )}
    </div>
  );
}
