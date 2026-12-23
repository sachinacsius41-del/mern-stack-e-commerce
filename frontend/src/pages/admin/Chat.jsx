
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Search,
  Send,
  MessageSquare,
  UserRound,
  LoaderCircle,
  RefreshCw,
  CheckCheck,
  Headphones,
  Circle,
  MessagesSquare,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import chatService from '../../services/chatService';
import { createChatSocket } from '../../services/chatSocketService';

const getId = (value) => {
  if (!value) return '';
  return String(value._id || value.id || value);
};

const getAvatar = (person) =>
  person?.avatar || person?.profileImageUrl || '';

const getInitials = (name = 'Customer') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'C';

const formatTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatConversationDate = (value) => {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const today = new Date();

  if (date.toDateString() === today.toDateString()) {
    return formatTime(value);
  }

  return date.toLocaleDateString([], {
    day: '2-digit',
    month: 'short',
  });
};

function CustomerAvatar({ person, size = 'normal' }) {
  const name = person?.name || 'Customer';
  const avatar = getAvatar(person);

  const dimensions =
    size === 'large' ? 'h-12 w-12 text-sm' : 'h-11 w-11 text-xs';

  return (
    <div
      className={`flex ${dimensions} shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E9DDCE] bg-gradient-to-br from-[#F5EBDD] to-[#E9D5BE] font-semibold text-[#8C603B] shadow-sm`}
    >
      {avatar ? (
        <img
          src={avatar}
          alt={`${name}'s profile`}
          className="h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}

function Chat() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [messageText, setMessageText] = useState('');

  const [loadingConversations, setLoadingConversations] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [connected, setConnected] = useState(false);
  const [customerTyping, setCustomerTyping] = useState(false);

  const socketRef = useRef(null);
  const selectedIdRef = useRef('');
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const searchRef = useRef(search);

  const selectedId = getId(selectedConversation);
  const customer = selectedConversation?.customer;
  const customerName = customer?.name || 'Customer';

  useEffect(() => {
    searchRef.current = search;
  }, [search]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });
  }, []);

  const fetchConversations = useCallback(async (manual = false) => {
    if (manual) {
      setRefreshing(true);
    }

    try {
      const response = await chatService.getAdminConversations({
        page: 1,
        limit: 50,
        search: searchRef.current.trim(),
      });

      const items = response.conversations || [];
      setConversations(items);

      // Keep selected customer information updated.
      setSelectedConversation((current) => {
        if (!current) return current;

        const updated = items.find(
          (item) => getId(item) === getId(current),
        );

        return updated || current;
      });

      return items;
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to refresh conversations.',
      );
      return [];
    } finally {
      setLoadingConversations(false);
      setRefreshing(false);
    }
  }, []);

  const addMessage = useCallback((newMessage) => {
    if (!newMessage?._id) return;

    setMessages((current) => {
      const exists = current.some(
        (message) => getId(message) === getId(newMessage),
      );

      if (exists) return current;
      return [...current, newMessage];
    });
  }, []);

  const markConversationRead = useCallback((conversationId) => {
    const socket = socketRef.current;

    if (!socket?.connected || !conversationId) return;

    socket.emit('chat:read', { conversationId }, (response) => {
      if (response?.success) {
        setConversations((current) =>
          current.map((conversation) =>
            getId(conversation) === conversationId
              ? { ...conversation, unreadForAdmin: 0 }
              : conversation,
          ),
        );
      }
    });
  }, []);

  const openConversation = useCallback(
    async (conversation) => {
      const conversationId = getId(conversation);
      if (!conversationId) return;

      setSelectedConversation(conversation);
      selectedIdRef.current = conversationId;
      setMessages([]);
      setCustomerTyping(false);
      setLoadingMessages(true);

      const socket = socketRef.current;

      if (socket?.connected) {
        socket.emit('chat:join', { conversationId }, (response) => {
          if (!response?.success) {
            toast.error('Unable to join this conversation.');
          }
        });
      }

      try {
        const response = await chatService.getAdminMessages(conversationId);

        if (selectedIdRef.current !== conversationId) return;

        setMessages(response.messages || []);
        markConversationRead(conversationId);

        setConversations((current) =>
          current.map((item) =>
            getId(item) === conversationId
              ? { ...item, unreadForAdmin: 0 }
              : item,
          ),
        );
      } catch (error) {
        toast.error(
          error.response?.data?.message || 'Unable to load messages.',
        );
      } finally {
        if (selectedIdRef.current === conversationId) {
          setLoadingMessages(false);
        }
      }
    },
    [markConversationRead],
  );

  // Initial loading and search.
  useEffect(() => {
    setLoadingConversations(true);

    const timer = setTimeout(() => {
      fetchConversations();
    }, 300);

    return () => clearTimeout(timer);
  }, [search, fetchConversations]);

  // Socket connection.
  useEffect(() => {
    const socket = createChatSocket();
    if (!socket) return undefined;

    socketRef.current = socket;

    const handleConnect = () => {
      setConnected(true);

      const activeId = selectedIdRef.current;

      if (activeId) {
        socket.emit('chat:join', { conversationId: activeId });
      }
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    const handleConversationUpdated = () => {
      fetchConversations();
    };

    const handleNewMessage = (message) => {
      const conversationId = getId(message?.conversation);

      if (conversationId && conversationId === selectedIdRef.current) {
        addMessage(message);
        markConversationRead(conversationId);
      }

      fetchConversations();
    };

    const handleTyping = (payload) => {
      if (
        getId(payload?.conversationId) === selectedIdRef.current &&
        payload?.role === 'customer'
      ) {
        setCustomerTyping(Boolean(payload.isTyping));
      }
    };

    const handleMessagesRead = (payload) => {
      if (
        getId(payload?.conversationId) === selectedIdRef.current &&
        payload?.readerRole === 'customer'
      ) {
        setMessages((current) =>
          current.map((message) =>
            message.senderRole === 'admin'
              ? {
                  ...message,
                  readAt: message.readAt || new Date().toISOString(),
                }
              : message,
          ),
        );
      }
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('chat:conversation-updated', handleConversationUpdated);
    socket.on('chat:new-message', handleNewMessage);
    socket.on('chat:typing', handleTyping);
    socket.on('chat:messages-read', handleMessagesRead);

    if (socket.connected) handleConnect();

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('chat:conversation-updated', handleConversationUpdated);
      socket.off('chat:new-message', handleNewMessage);
      socket.off('chat:typing', handleTyping);
      socket.off('chat:messages-read', handleMessagesRead);

      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [addMessage, fetchConversations, markConversationRead]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, customerTyping, scrollToBottom]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const handleMessageChange = (value) => {
    setMessageText(value);

    const socket = socketRef.current;

    if (!socket?.connected || !selectedId) return;

    socket.emit('chat:typing', {
      conversationId: selectedId,
      isTyping: true,
    });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('chat:typing', {
        conversationId: selectedId,
        isTyping: false,
      });
    }, 1000);
  };

  const handleSendMessage = (event) => {
    event.preventDefault();

    const text = messageText.trim();
    const socket = socketRef.current;

    if (!text || !selectedId || sending) return;

    if (!socket?.connected) {
      toast.error('Chat connection is unavailable. Please try again.');
      return;
    }

    setSending(true);

    socket.emit(
      'chat:send',
      { conversationId: selectedId, text },
      (response) => {
        setSending(false);

        if (!response?.success) {
          toast.error(response?.message || 'Message could not be sent.');
          return;
        }

        addMessage(response.message);
        setMessageText('');

        socket.emit('chat:typing', {
          conversationId: selectedId,
          isTyping: false,
        });

        fetchConversations();
      },
    );
  };

  const totalUnread = conversations.reduce(
    (total, conversation) =>
      total + (conversation.unreadForAdmin || 0),
    0,
  );

  return (
    <div className="space-y-6 pb-6">
      {/* Premium heading */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E9E0D5] bg-gradient-to-r from-white via-[#FCFAF7] to-[#F5EEE5] p-6 shadow-[0_8px_30px_rgba(50,35,20,0.035)] sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-[#A37547]/[0.06] blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="mb-3 flex items-center gap-2 text-[10px] font-bold tracking-[0.25em] text-[#A37547]">
              <Sparkles size={13} />
              MAISON CUSTOMER EXPERIENCE
            </div>

            <h1 className="font-serif text-3xl tracking-tight text-[#29231F] sm:text-4xl">
              Live Conversations
            </h1>

            <p className="mt-2 max-w-lg text-xs leading-6 text-[#898177] sm:text-sm">
              Personal support, meaningful conversations and exceptional
              customer care.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-[#E9E0D5] bg-white/80 px-4 py-3 shadow-sm">
              <Circle
                size={9}
                fill="currentColor"
                className={connected ? 'text-emerald-500' : 'text-amber-500'}
              />
              <span className="text-[11px] font-semibold text-[#62594F]">
                {connected ? 'Live connection' : 'Connecting...'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => fetchConversations(true)}
              disabled={refreshing}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E9E0D5] bg-white text-[#8C603B] shadow-sm transition hover:border-[#A37547] hover:bg-[#F8F2EA] disabled:cursor-not-allowed disabled:opacity-60"
              title="Refresh conversations"
              aria-label="Refresh conversations"
            >
              <RefreshCw
                size={17}
                className={refreshing ? 'animate-spin' : ''}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="group rounded-2xl border border-[#E9E0D5] bg-white p-5 shadow-[0_5px_20px_rgba(40,30,20,0.025)] transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.14em] text-[#A0968B]">
                TOTAL CONVERSATIONS
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#29231F]">
                {conversations.length}
              </h2>
              <p className="mt-1 text-[10px] text-[#A0968B]">
                Customer support threads
              </p>
            </div>
            <div className="rounded-2xl bg-[#F5EEE6] p-4 text-[#A37547] transition group-hover:bg-[#A37547] group-hover:text-white">
              <MessagesSquare size={23} />
            </div>
          </div>
        </div>

        <div className="group rounded-2xl border border-[#E9E0D5] bg-white p-5 shadow-[0_5px_20px_rgba(40,30,20,0.025)] transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.14em] text-[#A0968B]">
                UNREAD MESSAGES
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#29231F]">
                {totalUnread}
              </h2>
              <p className="mt-1 text-[10px] text-[#A0968B]">
                Awaiting your response
              </p>
            </div>
            <div className="rounded-2xl bg-[#F5EEE6] p-4 text-[#A37547] transition group-hover:bg-[#A37547] group-hover:text-white">
              <Headphones size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Chat workspace */}
      <div className="grid min-h-[680px] overflow-hidden rounded-2xl border border-[#E9E0D5] bg-white shadow-[0_12px_40px_rgba(40,30,20,0.045)] lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* Sidebar */}
        <section className="flex min-h-[320px] flex-col border-b border-[#EDE7DF] lg:border-b-0 lg:border-r">
          <div className="border-b border-[#EDE7DF] bg-[#FEFDFC] p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl text-[#29231F]">
                  Inbox
                </h2>
                <p className="mt-1 text-[10px] text-[#A0968B]">
                  Customer conversations
                </p>
              </div>

              <span className="rounded-full border border-[#E9DDCE] bg-[#F8F2EA] px-3 py-1.5 text-[10px] font-bold text-[#A37547]">
                {conversations.length} chats
              </span>
            </div>

            <div className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A0968B]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or email..."
                className="w-full rounded-xl border border-[#EAE4DB] bg-white py-3 pl-10 pr-4 text-xs text-[#39332D] outline-none transition placeholder:text-[#B0A89E] focus:border-[#B99A78] focus:ring-4 focus:ring-[#A37547]/[0.07]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loadingConversations ? (
              <div className="flex justify-center py-16">
                <LoaderCircle
                  size={24}
                  className="animate-spin text-[#A37547]"
                />
              </div>
            ) : conversations.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5EEE6] text-[#A37547]">
                  <MessageSquare size={24} />
                </div>
                <p className="mt-4 font-serif text-lg text-[#39332D]">
                  No conversations
                </p>
                <p className="mt-2 text-[11px] leading-5 text-[#A0968B]">
                  Customer messages will appear here.
                </p>
              </div>
            ) : (
              conversations.map((conversation) => {
                const id = getId(conversation);
                const isActive = id === selectedId;
                const person = conversation.customer;
                const name = person?.name || 'Customer';
                const unread = conversation.unreadForAdmin || 0;

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => openConversation(conversation)}
                    className={`flex w-full items-center gap-3 border-b border-[#F0ECE6] px-5 py-4 text-left transition ${
                      isActive
                        ? 'bg-[#F8F2EA] shadow-[inset_3px_0_0_#A37547]'
                        : 'bg-white hover:bg-[#FCFAF7]'
                    }`}
                  >
                    <CustomerAvatar person={person} />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-[#39332D]">
                          {name}
                        </p>
                        <span className="shrink-0 text-[9px] text-[#A0968B]">
                          {formatConversationDate(conversation.lastMessageAt)}
                        </span>
                      </div>

                      <p className="mt-1 truncate text-[10px] text-[#A0968B]">
                        {person?.email || 'Customer'}
                      </p>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <p className="truncate text-[11px] text-[#81786E]">
                          {conversation.lastMessage || 'Start a conversation'}
                        </p>

                        {unread > 0 && (
                          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#A37547] px-1.5 text-[9px] font-bold text-white shadow-sm">
                            {unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Conversation panel */}
        <section className="flex min-h-[600px] flex-col bg-[#FCFBF9]">
          {!selectedConversation ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-[#E9DDCE] bg-gradient-to-br from-[#F8F2EA] to-[#EFE1D0] text-[#A37547] shadow-sm">
                <MessageSquare size={31} strokeWidth={1.4} />
              </div>

              <h3 className="mt-6 font-serif text-2xl text-[#39332D]">
                Your Customer Inbox
              </h3>

              <p className="mt-2 max-w-xs text-xs leading-6 text-[#A0968B]">
                Select a conversation to view messages and provide personal
                customer support.
              </p>

              <div className="mt-6 flex items-center gap-2 text-[9px] font-bold tracking-[0.18em] text-[#B08B65]">
                <Sparkles size={12} />
                PREMIUM CUSTOMER CARE
              </div>
            </div>
          ) : (
            <>
              {/* Customer header */}
              <div className="flex items-center gap-3 border-b border-[#EDE7DF] bg-white px-5 py-4 sm:px-7">
                <CustomerAvatar person={customer} size="large" />

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-[#39332D]">
                    {customerName}
                  </h3>
                  <p className="mt-1 truncate text-[10px] text-[#A0968B]">
                    {customer?.email || 'Customer'}
                  </p>
                </div>

                <span className="flex items-center gap-1.5 rounded-full border border-[#E9DDCE] bg-[#F8F2EA] px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-[#A37547]">
                  <Circle size={6} fill="currentColor" />
                  {selectedConversation.status || 'Active'}
                </span>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-5 overflow-y-auto bg-[#FCFBF9] px-4 py-6 sm:px-7">
                {loadingMessages ? (
                  <div className="flex justify-center py-20">
                    <LoaderCircle
                      size={25}
                      className="animate-spin text-[#A37547]"
                    />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="py-20 text-center">
                    <UserRound
                      size={30}
                      className="mx-auto text-[#C7BDB1]"
                    />
                    <p className="mt-3 text-xs text-[#A0968B]">
                      No messages in this conversation.
                    </p>
                  </div>
                ) : (
                  messages.map((message) => {
                    const isAdmin = message.senderRole === 'admin';

                    return (
                      <div
                        key={getId(message)}
                        className={`flex ${
                          isAdmin ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`flex max-w-[88%] flex-col sm:max-w-[72%] ${
                            isAdmin ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div
                            className={`rounded-2xl px-4 py-3 shadow-sm ${
                              isAdmin
                                ? 'rounded-br-md bg-gradient-to-br from-[#A37547] to-[#855B38] text-white'
                                : 'rounded-bl-md border border-[#EAE5DE] bg-white text-[#39332D]'
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words text-xs leading-6">
                              {message.text}
                            </p>
                          </div>

                          <div className="mt-1.5 flex items-center gap-1.5 px-1">
                            <span className="text-[9px] text-[#A0968B]">
                              {formatTime(message.createdAt)}
                            </span>

                            {isAdmin && (
                              <CheckCheck
                                size={12}
                                className={
                                  message.readAt
                                    ? 'text-emerald-600'
                                    : 'text-[#A0968B]'
                                }
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {customerTyping && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl rounded-bl-md border border-[#EAE5DE] bg-white px-4 py-3 text-[10px] text-[#A0968B] shadow-sm">
                      Customer is typing...
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSendMessage}
                className="border-t border-[#EDE7DF] bg-white p-4 sm:p-5"
              >
                <div className="flex items-end gap-3">
                  <textarea
                    rows={1}
                    value={messageText}
                    onChange={(event) =>
                      handleMessageChange(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && !event.shiftKey) {
                        event.preventDefault();
                        handleSendMessage(event);
                      }
                    }}
                    placeholder="Write a thoughtful reply..."
                    maxLength={5000}
                    className="max-h-32 min-h-[48px] flex-1 resize-y rounded-xl border border-[#EAE4DB] bg-[#FCFBF9] px-4 py-3 text-xs leading-5 text-[#39332D] outline-none transition placeholder:text-[#B0A89E] focus:border-[#B99A78] focus:ring-4 focus:ring-[#A37547]/[0.07]"
                  />

                  <button
                    type="submit"
                    disabled={!messageText.trim() || sending || !connected}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#A37547] to-[#855B38] text-white shadow-[0_4px_12px_rgba(163,117,71,0.2)] transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label="Send message"
                  >
                    {sending ? (
                      <LoaderCircle size={18} className="animate-spin" />
                    ) : (
                      <Send size={17} />
                    )}
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-[9px] text-[#A0968B]">
                    Enter to send · Shift + Enter for a new line
                  </p>
                  <p className="text-[9px] text-[#B0A89E]">
                    {messageText.length}/5000
                  </p>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default Chat;
