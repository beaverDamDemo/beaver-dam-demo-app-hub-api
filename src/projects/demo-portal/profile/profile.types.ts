export interface ProfileResponse {
  id: number;
  email: string;
  displayName: string | null;
  jobTitle: string | null;
  location: string | null;
  bio: string | null;
  /** Signed URL, valid for about an hour; null when no avatar is set */
  avatarUrl: string | null;
  memberSince: Date;
  stats: {
    todos: number;
    completedTodos: number;
  };
}
