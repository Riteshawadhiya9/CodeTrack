export type Difficulty = "Easy" | "Medium" | "Hard";
export type Platform = "LeetCode" | "GeeksforGeeks" | "CodeStudio" | "HackerRank" | "Other";
export type ProblemStatus = "Not Started" | "Attempted" | "Solved" | "Revision";

export interface Topic {
  _id: string;
  name: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Problem {
  _id: string;
  title: string;
  platform: Platform;
  problemLink?: string;
  problemNumber?: number;
  difficulty: Difficulty;
  topics: Topic[] | string[];
  status: ProblemStatus;
  solutionLink?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  notes?: string;
  isFavorite?: boolean;
  solvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  profileImage?: string;
  createdAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  count?: number;
  data: T;
}

export interface AppNotification {
  id: string;
  type: "create" | "update" | "delete" | "status" | "topic";
  title: string;
  description: string;
  timestamp: string;
  unread: boolean;
}
