
import type { User } from "@/types/user";
import type { Conversation, Message } from "@/types/message";
import type { Group } from "@/types/group";


const BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8001/api/v1";

async function request<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token")
      : null;

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
      ...init.headers,
    },
  });

  const json = await res.json().catch(() => ({}));
// console.log("API URL:", url);
console.log("HTTP STATUS:", res.status);
console.log("API RESPONSE:", json);
  if (!res.ok || json.success === false) {
    throw new Error(json.message || "Request failed");
  }

  return (json.data ?? json) as T;
}

type LoginResponse = {
  accessToken: string;
};

const post = (body: unknown): RequestInit => ({
  method: "POST",
  body: JSON.stringify(body),
});


export const conversationApi = {
  getConversations: () =>
    request<Conversation[]>("/chats", {
      method: "GET",
    }),

  getOrCreateChat: (userId: string) =>
    request<Conversation>(`/chats/${userId}`, {
      method: "POST",
    }),
};

export const messageApi = {
  getMessages: (chatId: string) =>
    request<Message[]>(`/chats/${chatId}/messages`, {
      method: "GET",
    }),

  sendMessage: (chatId: string, text: string) =>
    request<Message>(`/chats/${chatId}/messages`, {
      method: "POST",
      body: JSON.stringify({ text }),
    }),
};



export const userApi = {
  getAllUsers: async () => {
    return request<User[]>("/user", {
      method: "GET",
    });
  },
};
export const api = {
  login: (b: {
    email: string;
    password: string;
  }) =>
    request<LoginResponse>("/auth/login", post(b)),

  register: (b: {
    name: string;
    email: string;
    password: string;
  }) =>
    request<{
      email: string;
      token: string;
    }>("/user/", post(b)),

  verifyOtp: (b: {
    token: string;
    otp: string;
  }) =>
    request<{
      id: string;
      email: string;
      accessToken: string;
    }>("/otp/verify-otp", post(b)),

  resendOtp: (b: {
    email: string;
  }) =>
    request<{
      token: string;
    }>("/otp/resend-otp", post(b)),

  conversations: () =>
    request<Conversation[]>("/chats"),

  messages: (chatId: string) =>
    request<Message[]>(`/chats/${chatId}/messages`),
};



export const groupApi = {
  createGroup: (name: string) =>
    request<Group>("/groups", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),

  getMyGroups: () =>
    request<Group[]>("/groups", {
      method: "GET",
    }),

  joinGroup: (inviteCode: string) =>
    request<Group>("/groups/join", {
      method: "POST",
      body: JSON.stringify({ inviteCode }),
    }),

  getGroupDetails: (groupId: string) =>
    request<Group>(`/groups/${groupId}`, {
      method: "GET",
    }),

  renameGroup: (groupId: string, name: string) =>
    request<Group>(`/groups/${groupId}`, {
      method: "PATCH",
      body: JSON.stringify({ name }),
    }),

  deleteGroup: (groupId: string) =>
    request<{ groupId: string }>(`/groups/${groupId}`, {
      method: "DELETE",
    }),

  leaveGroup: (groupId: string) =>
    request<{ message: string }>(`/groups/${groupId}/leave`, {
      method: "DELETE",
    }),

  getMessages: (
    groupId: string,
    cursor?: string,
    limit = 20
  ) => {
    const params = new URLSearchParams({
      limit: String(limit),
    });

    if (cursor) {
      params.set("cursor", cursor);
    }

    return request<{
      messages: unknown[];
      nextCursor: string | null;
      hasMore: boolean;
    }>(`/groups/${groupId}/messages?${params.toString()}`, {
      method: "GET",
    });
  },
};
