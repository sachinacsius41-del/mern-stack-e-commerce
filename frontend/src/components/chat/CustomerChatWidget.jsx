import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSelector } from 'react-redux';
import {
  Headphones,
  MessageSquare,
  Send,
  X,
  LoaderCircle,
} from 'lucide-react';

import chatService from '../../services/chatService';
import { createChatSocket } from '../../services/chatSocketService';

const isValidObjectId = (value) =>
  typeof value === 'string' &&
  /^[a-f\d]{24}$/i.test(value);

const getConversationId = (conversation) =>
  conversation?._id || conversation?.id || null;

const mergeMessages = (previous, incoming) => {
  const result = [...previous];

  const existingIds = new Set(
    previous.map((item) => String(item._id))
  );

  for (const item of incoming) {
    if (!item?._id) continue;

    const id = String(item._id);

    if (!existingIds.has(id)) {
      result.push(item);
      existingIds.add(id);
    }
  }

  return result.sort(
    (a, b) =>
      new Date(a.createdAt || 0).getTime() -
      new Date(b.createdAt || 0).getTime()
  );
};

const formatTime = (date) => {
  if (!date) return '';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return '';

  return parsedDate.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
};

function CustomerChatWidget() {
  const { initialized, isAuthenticated, user } = useSelector(
    (state) => state.auth
  );

  const [isOpen, setIsOpen] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [connected, setConnected] = useState(false);
  const [adminTyping, setAdminTyping] = useState(false);
  const [error, setError] = useState('');

  const socketRef = useRef(null);
  const chatPanelRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const conversationRef = useRef(null);
  const joinedConversationRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const adminTypingTimeoutRef = useRef(null);

  const isCustomer =
    initialized &&
    isAuthenticated &&
    user?.role === 'customer';

  const conversationId = getConversationId(conversation);

  // Keep the latest conversation ID available to socket listeners.
  useEffect(() => {
    conversationRef.current = conversationId;
  }, [conversationId]);

  // Reset chat when the customer session changes.
  useEffect(() => {
    setIsOpen(false);
    setConversation(null);
    setMessages([]);
    setMessage('');
    setError('');
    setAdminTyping(false);
    setConnected(false);
    setLoading(false);
    setSending(false);

    conversationRef.current = null;
    joinedConversationRef.current = null;
  }, [isCustomer, user?._id]);

  // LOCAL SCROLL CONTAINMENT
  // Never lock body or html while the chat is open.
  useEffect(() => {
    if (!isOpen || !isCustomer) return;

    const panel = chatPanelRef.current;

    if (!panel) return;

    const handleWheel = (event) => {
      const container = messagesContainerRef.current;

      const insideMessages =
        container &&
        event.target instanceof Node &&
        container.contains(event.target);

      // Header and input area must not scroll the website.
      if (!insideMessages) {
        if (event.cancelable) {
          event.preventDefault();
        }

        event.stopPropagation();
        return;
      }

      const canScroll =
        container.scrollHeight > container.clientHeight;

      const atTop = container.scrollTop <= 0;

      const atBottom =
        container.scrollTop + container.clientHeight >=
        container.scrollHeight - 1;

      const scrollingUp = event.deltaY < 0;
      const scrollingDown = event.deltaY > 0;

      // Prevent scroll chaining at the chat boundaries.
      if (
        !canScroll ||
        (scrollingUp && atTop) ||
        (scrollingDown && atBottom)
      ) {
        if (event.cancelable) {
          event.preventDefault();
        }
      }

      // Stop parent wheel handlers only inside the chat.
      event.stopPropagation();
    };

    panel.addEventListener('wheel', handleWheel, {
      passive: false,
    });

    return () => {
      panel.removeEventListener('wheel', handleWheel);
    };
  }, [isOpen, isCustomer]);

  // Maintain one socket connection per customer session.
  useEffect(() => {
    if (!isCustomer) return;

    const socket = createChatSocket();

    socketRef.current = socket;

    const handleConnect = () => {
      joinedConversationRef.current = null;
      setConnected(true);
    };

    const handleDisconnect = () => {
      setConnected(false);
      setAdminTyping(false);
      joinedConversationRef.current = null;
    };

    const handleNewMessage = (payload) => {
      const incomingMessage = payload?.message || payload;

      if (!incomingMessage?._id) return;

      const incomingConversationId =
        incomingMessage.conversationId?._id ||
        incomingMessage.conversationId;

      if (
        incomingConversationId &&
        String(incomingConversationId) !==
          String(conversationRef.current)
      ) {
        return;
      }

      setMessages((previous) =>
        mergeMessages(previous, [incomingMessage])
      );

      setAdminTyping(false);
    };

    const handleTyping = (data) => {
      if (!data) return;

      const typingConversationId =
        data.conversationId?._id || data.conversationId;

      if (
        typingConversationId &&
        String(typingConversationId) !==
          String(conversationRef.current)
      ) {
        return;
      }

      if (data.senderRole === 'customer') return;

      setAdminTyping(Boolean(data.isTyping));

      clearTimeout(adminTypingTimeoutRef.current);

      if (data.isTyping) {
        adminTypingTimeoutRef.current = setTimeout(() => {
          setAdminTyping(false);
        }, 2500);
      }
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleDisconnect);
    socket.on('chat:new-message', handleNewMessage);
    socket.on('chat:typing', handleTyping);

    if (socket.connected) {
      handleConnect();
    }

    return () => {
      clearTimeout(typingTimeoutRef.current);
      clearTimeout(adminTypingTimeoutRef.current);

      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleDisconnect);
      socket.off('chat:new-message', handleNewMessage);
      socket.off('chat:typing', handleTyping);

      socket.disconnect();

      socketRef.current = null;
      joinedConversationRef.current = null;
    };
  }, [isCustomer, user?._id]);

  // Load conversation and its messages.
  useEffect(() => {
    if (!isOpen || !isCustomer) return;

    let cancelled = false;

    const loadChat = async () => {
      try {
        setLoading(true);
        setError('');

        const conversationResponse =
          await chatService.getMyConversation();

        const conversationData =
          conversationResponse?.data?.data?.conversation ||
          conversationResponse?.data?.conversation ||
          conversationResponse?.conversation ||
          conversationResponse?.data?.data ||
          conversationResponse?.data ||
          conversationResponse;

        if (cancelled) return;

        const currentConversationId =
          getConversationId(conversationData);

        if (!isValidObjectId(currentConversationId)) {
          throw new Error(
            'Conversation ID not found or invalid.'
          );
        }

        conversationRef.current = currentConversationId;
        setConversation(conversationData);

        const messagesResponse =
          await chatService.getMyMessages(
            currentConversationId
          );

        if (cancelled) return;

        const messageData =
          messagesResponse?.data?.data?.messages ||
          messagesResponse?.data?.messages ||
          messagesResponse?.messages ||
          messagesResponse?.data?.data ||
          messagesResponse?.data ||
          messagesResponse;

        const loadedMessages = Array.isArray(messageData)
          ? messageData
          : [];

        setMessages((previous) =>
          mergeMessages(loadedMessages, previous)
        );
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              'Unable to load chat. Please try again.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadChat();

    return () => {
      cancelled = true;
    };
  }, [isOpen, isCustomer, user?._id]);

  // Join the conversation after the ID and socket are ready.
  useEffect(() => {
    const socket = socketRef.current;

    if (
      !isOpen ||
      !connected ||
      !socket?.connected ||
      !isValidObjectId(conversationId)
    ) {
      return;
    }

    if (joinedConversationRef.current !== conversationId) {
      socket.emit('chat:join', conversationId);
      joinedConversationRef.current = conversationId;
    }

    socket.emit('chat:read', conversationId);
  }, [isOpen, connected, conversationId, messages.length]);

  // Scroll only the messages container, never the page.
  useEffect(() => {
    if (!isOpen) return;

    const container = messagesContainerRef.current;

    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, adminTyping, isOpen, loading]);

  const stopTyping = () => {
    clearTimeout(typingTimeoutRef.current);

    const socket = socketRef.current;

    if (
      socket?.connected &&
      isValidObjectId(conversationRef.current)
    ) {
      socket.emit('chat:typing', {
        conversationId: conversationRef.current,
        isTyping: false,
      });
    }
  };

  const closeChat = () => {
    stopTyping();

    setIsOpen(false);
    setAdminTyping(false);
  };

  // Close chat with Escape.
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event) => {
      if (event.key !== 'Escape') return;

      clearTimeout(typingTimeoutRef.current);

      const socket = socketRef.current;

      if (
        socket?.connected &&
        isValidObjectId(conversationRef.current)
      ) {
        socket.emit('chat:typing', {
          conversationId: conversationRef.current,
          isTyping: false,
        });
      }

      setIsOpen(false);
      setAdminTyping(false);
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const handleMessageChange = (event) => {
    const value = event.target.value;

    setMessage(value);

    const socket = socketRef.current;

    if (
      !socket?.connected ||
      !isValidObjectId(conversationId)
    ) {
      return;
    }

    clearTimeout(typingTimeoutRef.current);

    socket.emit('chat:typing', {
      conversationId,
      isTyping: Boolean(value.trim()),
    });

    typingTimeoutRef.current = setTimeout(() => {
      if (!socket.connected) return;

      socket.emit('chat:typing', {
        conversationId,
        isTyping: false,
      });
    }, 1000);
  };

  const handleSendMessage = (event) => {
    event.preventDefault();

    const text = message.trim();
    const socket = socketRef.current;

    if (
      !text ||
      sending ||
      loading ||
      !isValidObjectId(conversationId)
    ) {
      return;
    }

    if (!socket?.connected) {
      setError('Connection lost. Please try again.');
      return;
    }

    setSending(true);
    setError('');

    stopTyping();

    socket.timeout(10000).emit(
      'chat:send',
      {
        conversationId,
        text,
      },
      (timeoutError, response) => {
        setSending(false);

        if (
          timeoutError ||
          response?.success === false ||
          response?.error
        ) {
          setError(
            response?.message ||
              'Message could not be sent. Please try again.'
          );

          return;
        }

        const sentMessage =
          response?.data?.message ||
          (response?.message?._id
            ? response.message
            : null) ||
          response?.data;

        if (sentMessage?._id) {
          setMessages((previous) =>
            mergeMessages(previous, [sentMessage])
          );
        }

        setMessage('');
      }
    );
  };

  if (!isCustomer || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div className="fixed bottom-4 right-4 z-[1000] sm:bottom-6 sm:right-6">
      {isOpen && (
        <section
          ref={chatPanelRef}
          aria-label="Maison customer support"
          className="
            fixed bottom-20 right-3
            flex h-[min(560px,calc(100dvh-110px))]
            w-[calc(100vw-24px)]
            flex-col overflow-hidden
            rounded-[24px] border border-[#e9e4dc]
            bg-[#f7f5f1]
            shadow-[0_20px_70px_rgba(25,24,22,0.22)]
            sm:bottom-24 sm:right-6 sm:w-[380px]
          "
          style={{
            overscrollBehavior: 'contain',
          }}
        >
          {/* CHAT HEADER */}
          <div
            className="
              relative shrink-0 overflow-hidden
              bg-gradient-to-br
              from-[#191816] via-[#28231e] to-[#40342a]
              px-5 py-5 text-white
            "
          >
            <div
              className="
                pointer-events-none absolute -right-10 -top-12
                h-32 w-32 rounded-full
                bg-[#a37547]/20 blur-3xl
              "
            />

            <div className="relative flex items-center gap-3">
              <div
                className="
                  flex h-12 w-12 shrink-0
                  items-center justify-center
                  rounded-2xl border border-[#c49a6c]/35
                  bg-[#a37547]/20 text-[#e5c39b]
                "
              >
                <Headphones size={23} strokeWidth={1.7} />
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className="
                    text-[10px] font-semibold uppercase
                    tracking-[0.22em] text-[#d1ad83]
                  "
                >
                  Maison Support
                </p>

                <h3
                  className="
                    mt-1 text-lg font-semibold
                    leading-tight text-white
                  "
                >
                  Personal Assistance
                </h3>

                <div className="mt-1.5 flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      connected
                        ? 'bg-emerald-400'
                        : 'bg-[#b5a596]'
                    }`}
                  />

                  <span className="text-xs text-white/75">
                    {connected ? 'Connected' : 'Connecting...'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={closeChat}
                aria-label="Close chat"
                className="
                  flex h-9 w-9 shrink-0 items-center
                  justify-center rounded-full
                  border border-white/15 bg-white/10
                  text-white transition
                  hover:bg-white/20
                "
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* INDEPENDENTLY SCROLLABLE MESSAGES */}
          <div
            ref={messagesContainerRef}
            className="
              min-h-0 flex-1 overflow-y-auto
              bg-[#f7f5f1] px-4 py-5
            "
            style={{
              overflowY: 'auto',
              overscrollBehaviorY: 'contain',
              WebkitOverflowScrolling: 'touch',
              scrollbarWidth: 'thin',
              scrollbarColor: '#cbbba9 transparent',
            }}
          >
            {/* WELCOME CARD */}
            <div
              className="
                mb-5 rounded-2xl border border-[#e9e4dc]
                bg-white px-4 py-4
                shadow-[0_3px_12px_rgba(25,24,22,0.04)]
              "
            >
              <div className="mb-2 flex items-center gap-2 text-[#a37547]">
                <MessageSquare size={16} />

                <span
                  className="
                    text-[10px] font-semibold uppercase
                    tracking-[0.18em]
                  "
                >
                  Welcome to Maison
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#51483f]">
                Hello! How can we help you today? Our team is
                here to assist you with products, orders and
                general enquiries.
              </p>
            </div>

            {loading && (
              <div
                className="
                  flex items-center justify-center gap-2
                  py-5 text-sm text-[#807568]
                "
              >
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />

                Loading conversation...
              </div>
            )}

            {!loading &&
              messages.map((item, index) => {
                const senderId =
                  item.sender?._id ||
                  item.senderId?._id ||
                  item.senderId ||
                  item.sender;

                const isOwnMessage =
                  item.senderRole === 'customer' ||
                  item.senderType === 'customer' ||
                  item.sender?.role === 'customer' ||
                  (senderId &&
                    String(senderId) === String(user?._id));

                return (
                  <div
                    key={item._id || index}
                    className={`mb-3 flex ${
                      isOwnMessage
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] px-4 py-3 ${
                        isOwnMessage
                          ? `
                            rounded-[18px] rounded-br-[5px]
                            bg-gradient-to-br
                            from-[#a37547] to-[#805932]
                            text-white
                            shadow-[0_3px_10px_rgba(163,117,71,0.18)]
                          `
                          : `
                            rounded-[18px] rounded-bl-[5px]
                            border border-[#e9e4dc]
                            bg-white text-[#29231f]
                          `
                      }`}
                    >
                      <p
                        className="
                          whitespace-pre-wrap break-words
                          text-sm leading-relaxed
                        "
                      >
                        {item.text || item.message}
                      </p>

                      {item.createdAt && (
                        <p
                          className={`mt-1.5 text-right text-[10px] ${
                            isOwnMessage
                              ? 'text-white/75'
                              : 'text-[#918477]'
                          }`}
                        >
                          {formatTime(item.createdAt)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}

            {adminTyping && (
              <div
                className="
                  mb-3 flex items-center gap-2
                  text-xs text-[#807568]
                "
              >
                <span className="flex gap-1">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="
                        h-1.5 w-1.5 animate-bounce
                        rounded-full bg-[#a37547]
                      "
                      style={{
                        animationDelay: `${dot * 150}ms`,
                      }}
                    />
                  ))}
                </span>

                Support is typing...
              </div>
            )}
          </div>

          {/* MESSAGE INPUT */}
          <div
            className="
              shrink-0 border-t border-[#e9e4dc]
              bg-white px-4 py-4
            "
          >
            {error && (
              <p
                role="alert"
                className="mb-2 text-xs text-red-600"
              >
                {error}
              </p>
            )}

            <form
              onSubmit={handleSendMessage}
              className="
                maison-chat-form
                flex items-center gap-2
                rounded-full border border-[#e9e4dc]
                bg-[#f7f5f1] py-1.5 pl-4 pr-1.5
              "
            >
              <input
                type="text"
                value={message}
                onChange={handleMessageChange}
                placeholder="Write your message..."
                aria-label="Write your message"
                autoComplete="off"
                maxLength={2000}
                className="
                  maison-chat-input
                  min-w-0 flex-1 bg-transparent
                  text-sm text-[#29231f]
                  placeholder:text-[#968a7e]
                "
              />

              <button
                type="submit"
                disabled={
                  !message.trim() ||
                  sending ||
                  loading ||
                  !connected ||
                  !isValidObjectId(conversationId)
                }
                aria-label="Send message"
                className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-full bg-[#a37547]
                  text-white transition
                  hover:bg-[#895e36]
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >
                {sending ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Send size={17} />
                )}
              </button>
            </form>
          </div>
        </section>
      )}

      {/* FLOATING CHAT BUTTON */}
      <button
        type="button"
        onClick={() => {
          if (isOpen) {
            closeChat();
          } else {
            setIsOpen(true);
          }
        }}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
        aria-expanded={isOpen}
        className="
          group relative flex h-14 w-14
          items-center justify-center
          rounded-full border border-[#c39a6d]
          bg-gradient-to-br from-[#b88a58] to-[#805832]
          text-white
          shadow-[0_8px_24px_rgba(128,88,50,0.35)]
          transition-all duration-200
          hover:-translate-y-0.5
          hover:shadow-[0_10px_30px_rgba(128,88,50,0.45)]
          sm:h-16 sm:w-16
        "
      >
        {isOpen ? (
          <X size={25} />
        ) : (
          <MessageSquare size={25} strokeWidth={1.8} />
        )}
      </button>

      {/* INPUT FOCUS STYLE */}
      <style>{`
        .maison-chat-input,
        .maison-chat-input:hover,
        .maison-chat-input:focus,
        .maison-chat-input:focus-visible,
        .maison-chat-input:active {
          border: 0 !important;
          outline: none !important;
          box-shadow: none !important;
          background: transparent !important;
          --tw-ring-shadow: 0 0 #0000 !important;
          --tw-ring-offset-shadow: 0 0 #0000 !important;
          --tw-ring-offset-width: 0px !important;
          -webkit-tap-highlight-color: transparent;
          appearance: none;
        }

        .maison-chat-form:focus,
        .maison-chat-form:focus-within {
          outline: none !important;
          box-shadow: none !important;
          border-color: #e9e4dc !important;
        }
      `}</style>
    </div>,
    document.body
  );
}

export default CustomerChatWidget;