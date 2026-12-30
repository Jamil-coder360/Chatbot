
"use client";

import { useEffect, useState } from "react";
import Avatar from "@/components/common/Avatar";
import Icon from "@/components/common/Icon";
import type { User } from "@/types/user";
import { userApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";

interface Props {
  activeId: string;
  onSelect: (id: string) => void;
  query: string;
  onQuery: (q: string) => void;
}

export default function Sidebar({
  activeId,
  onSelect,
  query,
  onQuery,
}: Props) {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);

        const data = await userApi.getAllUsers();
        setUsers(data);
      } catch (error) {
        console.error("Failed to fetch users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = users.filter(
    (user) =>
      user.id !== currentUser?.id &&
      (user.name.toLowerCase().includes(query.toLowerCase()) ||
        user.email.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <aside className="flex h-full w-full flex-col border-r border-line bg-white text-slate-900 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 md:w-[340px]">
      {/* Header */}
      <div className="px-5 pb-3 pt-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-brand">
          Messages
        </h1>

        {/* Search */}
        <label className="mt-4 flex items-center gap-2 rounded-xl bg-canvas px-3 py-2.5 transition-colors focus-within:ring-2 focus-within:ring-brand/40 dark:bg-slate-800">
          <Icon
            name="search"
            size={18}
            className="text-mute dark:text-slate-400"
          />

          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search users"
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-mute dark:text-slate-100 dark:placeholder:text-slate-400"
          />
        </label>
      </div>

      {/* User List */}
      <ul className="scroll-thin flex-1 overflow-y-auto">
        {loading ? (
          <li className="px-5 py-8 text-center text-sm text-mute dark:text-slate-400">
            Loading users...
          </li>
        ) : (
          <>
            {filteredUsers.map((user) => {
              const active = user.id === activeId;

              return (
                <li key={user.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(user.id)}
                    className={`flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors duration-200 ${
                      active
                        ? "bg-brand-soft dark:bg-brand/20"
                        : "hover:bg-canvas dark:hover:bg-slate-800"
                    }`}
                  >
                    <Avatar
                      src={user.profile ?? undefined}
                      name={user.name}
                      size={48}
                    />

                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold text-slate-900 dark:text-slate-100">
                        {user.name}
                      </span>

                      <span className="block truncate text-sm text-mute dark:text-slate-400">
                        {user.email}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}

            {filteredUsers.length === 0 && (
              <li className="px-5 py-8 text-center text-sm text-mute dark:text-slate-400">
                No users found.
              </li>
            )}
          </>
        )}
      </ul>
    </aside>
  );
}