
"use client";

import { useState } from "react";
import Icon from "@/components/common/Icon";
import { groupApi } from "@/services/api";

interface Props {
  onClose: () => void;
  onCreated: () => void;
}

export default function CreateGroupModal({
  onClose,
  onCreated,
}: Props) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Please enter a group name.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await groupApi.createGroup(name.trim());

      onCreated();
    } catch (err) {
      console.error("Create group error:", err);
      setError(
        err instanceof Error ? err.message : "Failed to create group."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Create Group
            </h2>
            <p className="mt-1 text-sm text-mute dark:text-slate-400">
              Create a new group and invite members.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-mute hover:bg-canvas dark:hover:bg-slate-800"
            aria-label="Close modal"
          >
            <Icon name="x" size={20} />
          </button>
        </div>

        <form onSubmit={handleCreate}>
          <label
            htmlFor="groupName"
            className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            Group Name
          </label>

          <input
            id="groupName"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter group name"
            maxLength={50}
            disabled={loading}
            className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />

          {error && (
            <p className="mt-2 text-sm text-red-500">{error}</p>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-canvas dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Group"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
