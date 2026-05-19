export interface User {
  id: string;
  email: string;
}

export interface Option {
  id: string;
  content: string;
  sort_order: number;
}

export interface OptionResult {
  id: string;
  content: string;
  sort_order: number;
  vote_count: number;
  percentage: number;
}

export interface Vote {
  id: string;
  title: string;
  description: string;
  short_code: string;
  creator_id: string;
  is_closed: boolean;
  deadline: string | null;
  created_at: string;
  options: Option[];
}

export interface VoteDetail {
  id: string;
  title: string;
  description: string;
  short_code: string;
  creator_id: string;
  is_closed: boolean;
  deadline: string | null;
  created_at: string;
  options: Option[];
  has_voted: boolean;
}

export interface VoteResult {
  id: string;
  title: string;
  description: string;
  is_closed: boolean;
  deadline: string | null;
  total_votes: number;
  options: OptionResult[];
}

export interface VoteListItem {
  id: string;
  title: string;
  short_code: string;
  is_closed: boolean;
  deadline: string | null;
  created_at: string;
  total_votes: number;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}
