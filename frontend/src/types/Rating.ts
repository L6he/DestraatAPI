export interface Rating {
  id: string;
  RatingValue: number;
  UserID: string;
  WadID: string;
}

export interface RatingInput {
  RatingValue: number;
  UserID: string;
  WadID: string;
}

export interface RatingAverage {
  WadID: string;
  averageRating: number;
  ratingCount: number;
}