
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
} from 'lucide-react';
import toast from 'react-hot-toast';
import chatService from '../../services/chatService';
import { createChatSocket } from '../../services/chatSocketService';

const getId = (value) => {
  if (!value) return '';
  return String(value._id || value.id || value);
};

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

function Chat() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [messageText, setMessageText] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [connected, setConnected] = useState(false);
  const [customerTyping, setCustomerTyping] = useState(false);

  const socketRef = useRef(null);
  const selectedIdRef = useRef('');
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const selectedId = getId(selectedConversation);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });
  }, []);

  const fetchConversations = useCallback(async () => {
    try {
      const response = await chatService.getAdminConversations({
        page: 1,
        limit: 50,
        search: search.trim(),
      });

      const items = response.conversations || [];
      setConversations(items);

      return items;
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to load conversations.',
      );
      return [];
    } finally {
      setLoadingConversations(false);
    }
  }, [search]);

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

      try {
        if (socket?.connected) {
          socket.emit('chat:join', { conversationId }, (response) => {
            if (!response?.success) {
              toast.error('Unable to join this conversation.');
            }
          });
        }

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

  // Initial conversations and search
  useEffect(() => {
    setLoadingConversations(true);

    const timer = setTimeout(() => {
      fetchConversations();
    }, 250);

    return () => clearTimeout(timer);
  }, [fetchConversations]);

  // Socket connection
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
              ? { ...message, readAt: message.readAt || new Date().toISOString() }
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

    if (socket.connected) {
      handleConnect();
    }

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

  // Scroll when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, customerTyping, scrollToBottom]);

  // Cleanup typing timer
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
      {
        conversationId: selectedId,
        text,
      },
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
    (total, conversation) => total + (conversation.unreadForAdmin || 0),
    0,
  );

  const customer = selectedConversation?.customer;
  const customerName = customer?.name || 'Customer';

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-bold tracking-[0.22em] text-[#A37547]">
            CUSTOMER SUPPORT
          </p>

          <h1 className="font-serif text-3xl text-[#29231F]">
            Live Chat
          </h1>

          <p className="mt-2 text-sm text-[#898177]">
            Manage customer conversations and provide support.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-[#E9E4DC] bg-white px-4 py-3">
            <span
              className={`h-2 w-2 rounded-full ${
                connected ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span className="text-xs font-medium text-[#6F665C]">
              {connected ? 'Connected' : 'Connecting'}
            </span>
          </div>

          <button
            type="button"
            onClick={fetchConversations}
            className="rounded-xl border border-[#E9E4DC] bg-white p-3 text-[#786F65] transition hover:border-[#A37547] hover:text-[#A37547]"
            title="Refresh conversations"
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E9E4DC] bg-white p-5 shadow-[0_4px_18px_rgba(40,30,20,0.025)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#898177]">
                Total Conversations
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-[#29231F]">
                {conversations.length}
              </h2>
            </div>
            <div className="rounded-xl bg-[#F5EEE6] p-3 text-[#A37547]">
              <MessageSquare size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E9E4DC] bg-white p-5 shadow-[0_4px_18px_rgba(40,30,20,0.025)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#898177]">
                Unread Messages
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-[#29231F]">
                {totalUnread}
              </h2>
            </div>
            <div className="rounded-xl bg-[#F5EEE6] p-3 text-[#A37547]">
              <Headphones size={21} />
            </div>
          </div>
        </div>
      </div>

      {/* Chat workspace */}
      <div className="grid min-h-[650px] overflow-hidden rounded-2xl border border-[#E9E4DC] bg-white shadow-[0_8px_30px_rgba(40,30,20,0.035)] lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* Conversation list */}
        <section className="flex min-h-[300px] flex-col border-b border-[#E9E4DC] lg:border-b-0 lg:border-r">
          <div className="border-b border-[#EEEAE4] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#39332D]">
                Conversations
              </h2>
              <span className="rounded-full bg-[#F5EEE6] px-2.5 py-1 text-[10px] font-bold text-[#A37547]">
                {conversations.length}
              </span>
            </div>

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0968B]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search customers..."
                className="w-full rounded-xl border border-[#E9E4DC] bg-[#FCFBF9] py-3 pl-10 pr-4 text-xs text-[#39332D] outline-none transition placeholder:text-[#B0A89E] focus:border-[#C5A17D] focus:ring-2 focus:ring-[#A37547]/10"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loadingConversations ? (
              <div className="flex justify-center py-14">
                <LoaderCircle size={24} className="animate-spin text-[#A37547]" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <MessageSquare
                  size={30}
                  className="mx-auto text-[#C7BDB1]"
                />
                <p className="mt-3 text-sm font-medium text-[#62594F]">
                  No conversations yet
                </p>
                <p className="mt-1 text-xs text-[#A0968B]">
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
                    className={`flex w-full items-start gap-3 border-b border-[#F0ECE6] px-5 py-4 text-left transition ${
                      isActive
                        ? 'bg-[#F7F1E9]'
                        : 'bg-white hover:bg-[#FCFAF7]'
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E9E0D5] bg-[#F5EEE6] text-sm font-semibold text-[#A37547]">
                      {person?.avatar ? (
                        <img
                          src={person.avatar}
                          alt={name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        name.charAt(0).toUpperCase()
                      )}
                    </div>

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
                          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#A37547] px-1.5 text-[9px] font-bold text-white">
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

        {/* Message panel */}
        <section className="flex min-h-[600px] flex-col">
          {!selectedConversation ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5EEE6] text-[#A37547]">
                <MessageSquare size={28} strokeWidth={1.5} />
              </div>

              <h3 className="mt-5 font-serif text-xl text-[#39332D]">
                Your Customer Inbox
              </h3>

              <p className="mt-2 max-w-xs text-xs leading-6 text-[#A0968B]">
                Select a conversation from the list to view messages and reply
                to your customers.
              </p>
            </div>
          ) : (
            <>
              {/* Customer header */}
              <div className="flex items-center gap-3 border-b border-[#EEEAE4] px-5 py-4 sm:px-7">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E9E0D5] bg-[#F5EEE6] text-sm font-semibold text-[#A37547]">
                  {customer?.avatar ? (
                    <img
                      src={customer.avatar}
                      alt={customerName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    customerName.charAt(0).toUpperCase()
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-[#39332D]">
                    {customerName}
                  </h3>
                  <p className="mt-1 truncate text-[10px] text-[#A0968B]">
                    {customer?.email || 'Customer'}
                  </p>
                </div>

                <span className="rounded-full bg-[#F5EEE6] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-wider text-[#A37547]">
                  {selectedConversation.status || 'Active'}
                </span>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-5 overflow-y-auto bg-[#FCFBF9] px-4 py-6 sm:px-7">
                {loadingMessages ? (
                  <div className="flex justify-center py-16">
                    <LoaderCircle
                      size={25}
                      className="animate-spin text-[#A37547]"
                    />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="py-16 text-center">
                    <UserRound
                      size={28}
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
                        className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[85%] sm:max-w-[72%] ${
                            isAdmin ? 'items-end' : 'items-start'
                          } flex flex-col`}
                        >
                          <div
                            className={`rounded-2xl px-4 py-3 shadow-sm ${
                              isAdmin
                                ? 'rounded-br-md bg-[#A37547] text-white'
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
                    <div className="rounded-2xl rounded-bl-md border border-[#EAE5DE] bg-white px-4 py-3 text-[10px] text-[#A0968B]">
                      Customer is typing...
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Message composer */}
              <form
                onSubmit={handleSendMessage}
                className="border-t border-[#EEEAE4] bg-white p-4 sm:p-5"
              >
                <div className="flex items-end gap-3">
                  <textarea
                    rows={1}
                    value={messageText}
                    onChange={(event) => handleMessageChange(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && !event.shiftKey) {
                        event.preventDefault();
                        handleSendMessage(event);
                      }
                    }}
                    placeholder="Write your message..."
                    maxLength={5000}
                    className="max-h-32 min-h-[46px] flex-1 resize-y rounded-xl border border-[#E9E4DC] bg-[#FCFBF9] px-4 py-3 text-xs leading-5 text-[#39332D] outline-none transition placeholder:text-[#B0A89E] focus:border-[#C5A17D] focus:ring-2 focus:ring-[#A37547]/10"
                  />

                  <button
                    type="submit"
                    disabled={!messageText.trim() || sending || !connected}
                    className="flex h-[46px] w-[48px] shrink-0 items-center justify-center rounded-xl bg-[#A37547] text-white shadow-sm transition hover:bg-[#8E633F] disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label="Send message"
                  >
                    {sending ? (
                      <LoaderCircle size={18} className="animate-spin" />
                    ) : (
                      <Send size={17} />
                    )}
                  </button>
                </div>

                <p className="mt-2 text-[9px] text-[#A0968B]">
                  Press Enter to send · Shift + Enter for a new line
                </p>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default Chat;
