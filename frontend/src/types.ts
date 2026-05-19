export interface User {
  id: number;
  email: string;
  created_at: string;
}

export interface PollOption {
  id: number;
  text: string;
}

export interface PollOptionWithVotes extends PollOption {
  vote_count: number;
}

export interface Poll {
  id: number;
  title: string;
  description: string | null;
  short_code: string;
  creator_id: number;
  is_active: boolean;
  deadline: string | null;
  created_at: string;
  options: PollOption[];
}

export interface PollWithResults extends Poll {
  options: PollOptionWithVotes[];
  total_votes: number;
  user_has_voted: boolean;
  user_voted_option_id: number | null;
}
