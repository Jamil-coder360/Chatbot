
import type { User } from "./user";

export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  role: "ADMIN" | "MEMBER";
  joinedAt: string;
  user: User;
}

export interface Group {
  id: string;
  name: string;
  inviteCode: string;
  createdBy: string;
  createdAt: string;
  myRole?: "ADMIN" | "MEMBER";
  members?: GroupMember[];
  _count?: {
    members: number;
    messages: number;
  };
}
