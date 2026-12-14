export interface Comment {
  id: string;
  WadID: string;
  UserID: string;
  WadCommentsTitle: string;
  WadCommentsContent: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CommentInput {
  UserID: string;
  WadID: string;
  WadCommentsTitle: string;
  WadCommentsContent: string;
}