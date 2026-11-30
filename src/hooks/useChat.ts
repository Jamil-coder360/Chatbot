
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { User } from "@/types/user";
import type {
  Message,
  Conversation,
} from "@/types/message";

import {
  userApi,
  conversationApi,
  messageApi,
} from "@/services/api";

import { useSocket } from "@/hooks/useSocket";
import { useAuth } from "@/context/AuthContext";

type TypingPayload = {
  chatId: string;
  senderId: string;
  isTyping: boolean;
};

export function useChat() {
  const { user: currentUser } = useAuth();

  // States
  const [users, setUsers] = useState<User[]>([]);
  const [activeUserId, setActiveUserId] = useState("");

  const [activeChat, setActiveChat] =
    useState<Conversation | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [query, setQuery] = useState("");

  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const [chatError, setChatError] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Refs
  const selectionVersion = useRef(0);
  const activeChatIdRef = useRef<string | undefined>(undefined);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const socket = useSocket();

  // Active chat ID
  const activeChatId = activeChat?.id;

  // Keep latest active chat ID in ref
  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  // Fetch users
  useEffect(() => {
    let mounted = true;

    const fetchUsers = async () => {
      try {
        setLoading(true);
        setChatError("");

        const data = await userApi.getAllUsers();

        if (!mounted) return;

        setUsers(
          data.filter(
            (item) => item.id !== currentUser?.id
          )
        );
      } catch (error) {
        console.error("Failed to fetch users:", error);

        if (mounted) {
          setChatError("Failed to load users.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    if (currentUser?.id) {
      fetchUsers();
    }

    return () => {
      mounted = false;
    };
  }, [currentUser?.id]);

  // Selected user
  const activeUser = useMemo(() => {
    return (
      users.find((item) => item.id === activeUserId) ?? null
    );
  }, [users, activeUserId]);

  // Filter users
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();

    return users.filter(
      (item) =>
        item.name.toLowerCase().includes(search) ||
        item.email.toLowerCase().includes(search)
    );
  }, [users, query]);

  // Add message without duplicates
  const addMessage = useCallback((message: Message) => {
    setMessages((previous) => {
      const exists = previous.some(
        (item) => item.id === message.id
      );

      if (exists) {
        return previous;
      }

      return [...previous, message];
    });
  }, []);

  // Merge messages without losing socket messages
  const mergeMessages = useCallback(
    (loadedMessages: Message[]) => {
      setMessages((previous) => {
        const messageMap = new Map<string, Message>();

        loadedMessages.forEach((message) => {
          messageMap.set(message.id, message);
        });

        previous.forEach((message) => {
          messageMap.set(message.id, message);
        });

        return Array.from(messageMap.values());
      });
    },
    []
  );

  // Receive real-time messages
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message: Message) => {
      if (message.chatId !== activeChatIdRef.current) {
        return;
      }

      addMessage(message);
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [socket, addMessage]);

  // Receive typing indicator
  useEffect(() => {
    if (!socket) return;

    const handleTyping = (data: TypingPayload) => {
      if (data.chatId !== activeChatIdRef.current) {
        return;
      }

      if (data.senderId !== activeUserId) {
        return;
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }

      setIsTyping(data.isTyping);

      if (data.isTyping) {
        typingTimeoutRef.current = setTimeout(() => {
          setIsTyping(false);
          typingTimeoutRef.current = null;
        }, 3000);
      }
    };

    socket.on("typing", handleTyping);

    return () => {
      socket.off("typing", handleTyping);
    };
  }, [socket, activeUserId]);

  // Select user and open/create chat
  const setActiveId = useCallback(
    async (userId: string) => {
      if (!userId) return;

      const selection = ++selectionVersion.current;

      // Stop typing in previous chat
      const previousChatId = activeChatIdRef.current;

      if (previousChatId && socket) {
        socket.emit("typing", {
          chatId: previousChatId,
          isTyping: false,
        });
      }

      // Reset states
      setActiveUserId(userId);
      setActiveChat(null);
      activeChatIdRef.current = undefined;

      setMessages([]);
      setIsTyping(false);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
      setChatError("");
      setMessagesLoading(true);

      try {
        // Create or get conversation
        const conversation =
          await conversationApi.getOrCreateChat(userId);

        if (selection !== selectionVersion.current) {
          return;
        }

        setActiveChat(conversation);
        activeChatIdRef.current = conversation.id;

        // Load conversation messages
        const data = await messageApi.getMessages(
          conversation.id
        );

        if (selection !== selectionVersion.current) {
          return;
        }

        // Preserve any socket messages received during loading
        mergeMessages(data);
      } catch (error) {
        console.error("Failed to open chat:", error);

        if (selection === selectionVersion.current) {
          setChatError(
            error instanceof Error
              ? error.message
              : "Failed to open chat."
          );
        }
      } finally {
        if (selection === selectionVersion.current) {
          setMessagesLoading(false);
        }
      }
    },
    [socket, mergeMessages]
  );

  // Send typing event
  const sendTyping = useCallback(
    (typing: boolean) => {
      if (!socket || !activeChatId) return;

      socket.emit("typing", {
        chatId: activeChatId,
        isTyping: typing,
      });
    },
    [socket, activeChatId]
  );

  // Send message
  const send = useCallback(
    async (text: string) => {
      const trimmedText = text.trim();

      if (
        !trimmedText ||
        !activeChatId ||
        sending
      ) {
        return;
      }

      try {
        setSending(true);

        // Stop typing
        sendTyping(false);

        // Save message to database
        const savedMessage = await messageApi.sendMessage(
          activeChatId,
          trimmedText
        );

        // Show own message immediately
        addMessage(savedMessage);
      } catch (error) {
        console.error("Failed to send message:", error);
        throw error;
      } finally {
        setSending(false);
      }
    },
    [activeChatId, sending, sendTyping, addMessage]
  );

  // Stop typing when leaving current chat
  useEffect(() => {
    return () => {
      const chatId = activeChatIdRef.current;

      if (chatId && socket) {
        socket.emit("typing", {
          chatId,
          isTyping: false,
        });
      }
    };
  }, [socket]);

  // Return
  return {
    conversations: filtered,
    users: filtered,

    active: activeUser
      ? {
          id: activeChat?.id ?? "",
          user: activeUser,
        }
      : null,

    activeUser,
    activeUserId,
    activeChat,
    activeChatId,

    messages,

    setActiveId,
    setMessages,

    query,
    setQuery,

    send,
    sendTyping,

    isTyping,

    loading,
    messagesLoading,
    sending,
    chatError,
  };
}
