
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "./Sidebar";
import ChatHeader from "@/components/chat/ChatHeader";
import MessageList from "@/components/chat/MessageList";
import ChatInput from "@/components/chat/ChatInput";
import Avatar from "@/components/common/Avatar";
import Icon from "@/components/common/Icon";

import { useChat } from "@/hooks/useChat";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

const media = [11, 22, 33, 44, 55, 66].map(
  (n) => `https://picsum.photos/seed/chat${n}/200`
);

type Tab = "chat" | "users" | "bell";

export default function ChatLayout() {
  const { user, ready, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const chat = useChat();
  const { active } = chat;

  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>("users");
  const [mobileView, setMobileView] = useState<"list" | "chat">("list");

  // Authentication
  useEffect(() => {
    if (ready && !user) {
      router.replace("/login");
    }
  }, [ready, user, router]);

  // Logout
  const handleSignOut = async () => {
    await signOut();
    router.replace("/login");
  };

  // Navigation
  const handleNavigation = (tab: Tab | "gear") => {
    if (tab === "gear") {
      toggleTheme();
      return;
    }

    setActiveTab(tab);

    if (tab === "users") {
      setMobileView("list");
    }

    if (tab === "chat") {
      setMobileView(active ? "chat" : "list");
    }

    if (tab === "bell") {
      setMobileView("chat");
    }
  };

  // User selection
  const handleUserSelect = (id: string) => {
    chat.setActiveId(id);
    setActiveTab("chat");
    setMobileView("chat");
  };

  if (!ready || !user) return null;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white dark:bg-slate-950">

      {/* Main Navigation */}
      <nav
        className="hidden w-[72px] shrink-0 flex-col items-center gap-2 bg-brand py-5 text-white/70 lg:flex"
        aria-label="Main navigation"
      >
        <span className="mb-4 text-2xl font-black text-white">
          m
        </span>

        {(["chat", "users", "bell", "gear"] as const).map(
          (item) => {
            const selected = activeTab === item;

            return (
              <button
                key={item}
                type="button"
                onClick={() => handleNavigation(item)}
                className={`grid h-11 w-11 place-items-center rounded-xl transition-colors ${
                  selected
                    ? "bg-white/20 text-white"
                    : "hover:bg-white/15 hover:text-white"
                }`}
                aria-label={
                  item === "gear"
                    ? `Switch to ${theme === "light" ? "dark" : "light"} theme`
                    : item
                }
                aria-pressed={
                  item === "gear" ? undefined : selected
                }
                title={
                  item === "gear"
                    ? `Switch to ${theme === "light" ? "dark" : "light"} mode`
                    : item
                }
              >
                <Icon name={item} />
              </button>
            );
          }
        )}

        {/* Bottom Navigation */}
        <div className="mt-auto flex flex-col items-center gap-3">

          <button
            type="button"
            onClick={handleSignOut}
            className="grid h-11 w-11 place-items-center rounded-xl hover:bg-white/15"
            aria-label="Sign out"
            title="Sign out"
          >
            <Icon name="out" />
          </button>

          <Avatar
            name={user?.name ?? "Me"}
            src={user?.profile ?? undefined}
            size={38}
          />

        </div>
      </nav>

      {/* User Sidebar */}
      <div
        className={`${
          mobileView === "list" ? "flex" : "hidden"
        } w-full shrink-0 md:flex md:w-auto`}
      >
        <Sidebar
          activeId={chat.activeUserId}
          query={chat.query}
          onQuery={chat.setQuery}
          onSelect={handleUserSelect}
        />
      </div>

      {/* Main Content */}
      {activeTab === "bell" ? (

        /* Notifications */
        <section className="flex min-w-0 flex-1 flex-col bg-canvas dark:bg-slate-950">

          <div className="border-b border-line p-6 dark:border-slate-800">
            <h2 className="text-xl font-bold dark:text-white">
              Notifications
            </h2>

            <p className="mt-1 text-sm text-mute">
              Your recent notifications
            </p>
          </div>

          <div className="flex flex-1 items-center justify-center">
            <div className="text-center">
              <Icon name="bell" size={36} />

              <p className="mt-3 text-sm text-mute">
                No notifications yet
              </p>
            </div>
          </div>

        </section>

      ) : activeTab === "users" ? (

        /* Users Welcome */
        <section className="flex min-w-0 flex-1 items-center justify-center bg-canvas dark:bg-slate-950">

          <div className="text-center">
            <Icon name="users" size={36} />

            <p className="mt-3 text-sm text-mute">
              Select a user to start chatting
            </p>
          </div>

        </section>

      ) : active ? (

        /* Chat Section */
        <>
          <section
            className={`${
              mobileView === "chat" ? "flex" : "hidden"
            } min-w-0 flex-1 flex-col bg-canvas dark:bg-slate-950 md:flex`}
          >

            <ChatHeader
              user={active.user}
              onBack={() => {
                setMobileView("list");
                setActiveTab("users");
              }}
            />

            {chat.chatError && (
              <p
                role="alert"
                className="bg-red-50 px-4 py-2 text-sm text-red-600"
              >
                {chat.chatError}
              </p>
            )}

            <MessageList
              messages={chat.messages}
              meId={user.id}
              loading={chat.messagesLoading}
              typing={chat.isTyping}
            />

            <ChatInput
              onSend={chat.send}
              onTyping={chat.sendTyping}
              disabled={!active.id || chat.messagesLoading}
              sending={chat.sending}
            />

          </section>

          {/* User Information Panel */}
          <aside className="hidden w-[300px] shrink-0 flex-col border-l border-line bg-white p-6 dark:border-slate-800 dark:bg-slate-900 xl:flex">

            <div className="flex flex-col items-center text-center">

              <Avatar
                src={active.user.profile ?? undefined}
                name={active.user.name}
                size={104}
              />

              <h2 className="mt-4 text-xl font-extrabold dark:text-white">
                {active.user.name}
              </h2>

              <p className="text-sm text-mute">
                Offline
              </p>

              <div className="mt-4 flex gap-3 text-brand">
                {(["bell", "search"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="grid h-10 w-10 place-items-center rounded-full bg-brand-soft"
                    aria-label={item}
                  >
                    <Icon name={item} size={18} />
                  </button>
                ))}
              </div>

            </div>

            {/* Shared Media */}
            <h3 className="mb-3 mt-8 text-sm font-bold dark:text-white">
              Shared media
            </h3>

            <div className="grid grid-cols-3 gap-2">
              {media.map((src) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  className="aspect-square rounded-lg object-cover"
                />
              ))}
            </div>

            {/* User Actions */}
            <ul className="mt-8 space-y-1 text-sm font-semibold">

              <li>
                <button
                  type="button"
                  className="w-full rounded-lg px-2 py-2.5 text-left hover:bg-canvas"
                >
                  Shared files
                </button>
              </li>

              <li>
                <button
                  type="button"
                  className="w-full rounded-lg px-2 py-2.5 text-left hover:bg-canvas"
                >
                  Privacy & support
                </button>
              </li>

              <li>
                <button
                  type="button"
                  className="w-full rounded-lg px-2 py-2.5 text-left text-red-500 hover:bg-red-50"
                >
                  Block {active.user.name.split(" ")[0]}
                </button>
              </li>

            </ul>

          </aside>
        </>

      ) : (

        /* No Active Chat */
        <section className="flex min-w-0 flex-1 items-center justify-center bg-canvas dark:bg-slate-950">

          <div className="text-center">
            <Icon name="chat" size={36} />

            <p className="mt-3 text-sm text-mute">
              Select a user to start chatting
            </p>
          </div>

        </section>

      )}

    </div>
  );
}
