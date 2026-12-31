
"use client";

import { useEffect, useState } from "react";
import Avatar from "@/components/common/Avatar";
import Icon from "@/components/common/Icon";
import type { User } from "@/types/user";
import { userApi, groupApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import type { Group } from "@/types/group";
import CreateGroupModal from "@/components/group/CreateGroupModel";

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

  const [groups, setGroups] = useState<Group[]>([]);
  const [groupsLoading, setGroupsLoading] = useState(true);
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  // Fetch users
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

  // Fetch groups
  const fetchGroups = async () => {
    try {
      setGroupsLoading(true);
      const data = await groupApi.getMyGroups();
      setGroups(data);
    } catch (error) {
      console.error("Failed to fetch groups:", error);
    } finally {
      setGroupsLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const filteredUsers = users.filter(
    (user) =>
      user.id !== currentUser?.id &&
      (user.name.toLowerCase().includes(query.toLowerCase()) ||
        user.email.toLowerCase().includes(query.toLowerCase()))
  );

  const filteredGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleGroupCreated = () => {
    setShowCreateGroup(false);
    fetchGroups();
  };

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
            placeholder="Search users and groups"
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-mute dark:text-slate-100 dark:placeholder:text-slate-400"
          />
        </label>
      </div>

      {/* Groups Section */}
      <section className="border-b border-line dark:border-slate-800">
        <div className="flex items-center justify-between px-5 py-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-mute dark:text-slate-400">
            Groups
          </h2>

          <button
            type="button"
            onClick={() => setShowCreateGroup(true)}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft dark:hover:bg-brand/20"
          >
            <Icon name="plus" size={15} />
            Create
          </button>
        </div>

        {groupsLoading ? (
          <p className="px-5 pb-4 text-sm text-mute dark:text-slate-400">
            Loading groups...
          </p>
        ) : filteredGroups.length > 0 ? (
          <ul className="max-h-52 overflow-y-auto">
            {filteredGroups.map((group) => (
              <li key={group.id}>
                <button
                  type="button"
                  onClick={() => onSelect(`group:${group.id}`)}
                  className={`flex w-full items-center gap-3 px-5 py-3 text-left transition-colors ${
                    activeId === `group:${group.id}`
                      ? "bg-brand-soft dark:bg-brand/20"
                      : "hover:bg-canvas dark:hover:bg-slate-800"
                  }`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand dark:bg-brand/20">
                    <Icon name="users" size={20} />
                  </div>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">
                      {group.name}
                    </span>
                    <span className="block text-xs text-mute dark:text-slate-400">
                      {group._count?.members ?? 0} members
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 pb-4 text-sm text-mute dark:text-slate-400">
            No groups found.
          </p>
        )}
      </section>

      {/* Users Section */}
      <section className="flex-1 overflow-hidden">
        <div className="px-5 py-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-mute dark:text-slate-400">
            Direct Messages
          </h2>
        </div>

        <ul className="scroll-thin h-[calc(100%-40px)] overflow-y-auto">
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
                        <span className="block truncate font-bold">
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
      </section>

      {/* Create Group Modal */}
      {showCreateGroup && (
        <CreateGroupModal
          onClose={() => setShowCreateGroup(false)}
          onCreated={handleGroupCreated}
        />
      )}
    </aside>
  );
}
