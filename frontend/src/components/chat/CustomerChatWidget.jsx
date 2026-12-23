
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Headphones,
  MessageSquare,
  Send,
  X,
  LoaderCircle,
} from 'lucide-react';
import chatService from '../../services/chatService';
import createChatSocket from '../../services/chatSocketService';

function CustomerChatWidget() {
  const { user, isAuthenticated, initialized } = useSelector(
    (state) => state.auth,
  );

  const [isOpen, setIsOpen] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [connected, setConnected] = useState(false);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState('');

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);

  const isCustomer =
    initialized && isAuthenticated && user?.role === 'customer';

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!isCustomer) return undefined;

    let active = true;
    let socket;

    const initializeChat = async () => {
      try {
        setLoading(true);
        setError('');

        socket = createChatSocket();

        if (!socket) {
          throw new Error('Please log in again to use live chat.');
        }

        socketRef.current = socket;

        socket.on('connect', () => {
          if (active) setConnected(true);
        });

        socket.on('disconnect', () => {
          if (active) setConnected(false);
        });

        socket.on('connect_error', () => {
          if (active) setConnected(false);
        });

        const response = await chatService.getMyConversation();
        const currentConversation = response.conversation;

        if (!active) return;

        setConversation(currentConversation);

        socket.on('chat:new-message', (message) => {
          if (
            !active ||
            String(message.conversation) !==
              String(currentConversation._id)
          ) {
            return;
          }

          setMessages((previous) => {
            if (previous.some((item) => item._id === message._id)) {
              return previous;
            }

            return [...previous, message];
          });

          if (message.senderRole === 'admin' && isOpen) {
            socket.emit('chat:read', currentConversation._id);
          }
        });

        socket.on('chat:typing', (payload) => {
          if (payload.role === 'admin' && active) {
            setTyping(Boolean(payload.isTyping));
          }
        });

        socket.emit(
          'chat:join',
          currentConversation._id,
          async (joinResponse) => {
            if (!active) return;

            if (!joinResponse?.success) {
              setError(joinResponse?.message || 'Unable to join chat.');
              return;
            }

            try {
              const messagesResponse =
                await chatService.getMyMessages(currentConversation._id);

              if (!active) return;

              setMessages(messagesResponse.messages || []);
              socket.emit('chat:read', currentConversation._id);
            } catch (requestError) {
              if (active) {
                setError(
                  requestError.response?.data?.message ||
                    'Unable to load messages.',
                );
              }
            } finally {
              if (active) setLoading(false);
            }
          },
        );
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              'Unable to start chat.',
          );
          setLoading(false);
        }
      }
    };

    initializeChat();

    return () => {
      active = false;
      clearTimeout(typingTimerRef.current);

      if (socket) {
        socket.removeAllListeners();
        socket.disconnect();
      }

      socketRef.current = null;
    };
  }, [isCustomer, user?._id, user?.id, isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, typing, isOpen, scrollToBottom]);

  const handleTyping = (value) => {
    setMessageText(value);

    const socket = socketRef.current;
    if (!socket || !conversation) return;

    socket.emit('chat:typing', {
      conversationId: conversation._id,
      isTyping: Boolean(value.trim()),
    });

    clearTimeout(typingTimerRef.current);

    if (value.trim()) {
      typingTimerRef.current = setTimeout(() => {
        socket.emit('chat:typing', {
          conversationId: conversation._id,
          isTyping: false,
        });
      }, 1500);
    }
  };

  const handleSend = (event) => {
    event.preventDefault();

    const text = messageText.trim();
    const socket = socketRef.current;

    if (!text || !socket || !conversation || sending) return;

    setSending(true);
    setError('');

    socket.emit(
      'chat:send',
      {
        conversationId: conversation._id,
        text,
      },
      (response) => {
        setSending(false);

        if (!response?.success) {
          setError(response?.message || 'Message could not be sent.');
          return;
        }

        setMessageText('');
        socket.emit('chat:typing', {
          conversationId: conversation._id,
          isTyping: false,
        });
      },
    );
  };

  if (!isCustomer) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 flex h-[min(570px,75vh)] w-[min(370px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-[#e9e4dc] bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#191816] px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#a37547]">
                <Headphones size={20} />
              </div>

              <div>
                <h3 className="font-serif text-lg">MAISON Support</h3>
                <p className="text-xs text-white/65">
                  {connected ? 'Online support' : 'Connecting...'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full p-2 text-white/80 transition hover:bg-white/10 hover:text-white"
              aria-label="Close chat"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto bg-[#f8f6f2] p-4">
            <div className="rounded-xl border border-[#e9e4dc] bg-white p-3 text-center">
              <p className="text-sm font-medium text-[#29231f]">
                Welcome to MAISON Support
              </p>
              <p className="mt-1 text-xs text-[#817970]">
                Send us a message. Our team will assist you.
              </p>
            </div>

            {loading && (
              <div className="flex justify-center py-6">
                <LoaderCircle className="animate-spin text-[#a37547]" />
              </div>
            )}

            {!loading &&
              messages.map((message) => {
                const isMine =
                  String(message.sender?._id || message.sender) ===
                  String(user?._id || user?.id);

                return (
                  <div
                    key={message._id}
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                        isMine
                          ? 'rounded-br-sm bg-[#a37547] text-white'
                          : 'rounded-bl-sm border border-[#e9e4dc] bg-white text-[#29231f]'
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words text-sm">
                        {message.text}
                      </p>

                      <p
                        className={`mt-1 text-right text-[10px] ${
                          isMine ? 'text-white/70' : 'text-[#928a80]'
                        }`}
                      >
                        {new Date(message.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}

            {typing && (
              <p className="text-xs text-[#817970]">
                Support is typing...
              </p>
            )}

            <div ref={messagesEndRef} />
          </div>

          {error && (
            <p className="border-t border-red-100 bg-red-50 px-4 py-2 text-xs text-red-600">
              {error}
            </p>
          )}

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-[#e9e4dc] bg-white p-3"
          >
            <input
              type="text"
              value={messageText}
              onChange={(event) => handleTyping(event.target.value)}
              placeholder="Type your message..."
              maxLength={5000}
              disabled={loading || !conversation || !connected}
              className="min-w-0 flex-1 rounded-full border border-[#e9e4dc] bg-[#f8f6f2] px-4 py-3 text-sm outline-none transition focus:border-[#a37547] disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={
                !messageText.trim() ||
                sending ||
                loading ||
                !connected
              }
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#a37547] text-white transition hover:bg-[#8d623b] disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              {sending ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Send size={18} />
              )}
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className="flex h-14 items-center gap-3 rounded-full bg-[#191816] px-5 text-white shadow-xl transition hover:bg-[#a37547]"
      >
        {isOpen ? <X size={21} /> : <MessageSquare size={21} />}
        <span className="text-sm font-medium">
          {isOpen ? 'Close chat' : 'Chat with us'}
        </span>
      </button>
    </div>
  );
}

export default CustomerChatWidget;
