export interface ConnectResponse {
  request_id: string;
  status: boolean;
  data: {
    id: string;
    privy_id: string | null;
    evm_address: string | null;
    cosmos_address: string | null;
    solana_address: string | null;
  };
}

export interface CampaignPoint {
  campaign_slug: string;
  points: number;
}

export interface LeaderboardStats {
  total_points: number;
  rank: number;
}

export interface PointsResponse {
  request_id: string;
  status: boolean;
  data: {
    id: string;
    privy_id: string | null;
    evm_address: string | null;
    cosmos_address: string | null;
    solana_address: string | null;
    allora_leaderboard_stats: LeaderboardStats | null;
    evm_leaderboard_stats: LeaderboardStats | null;
    campaign_points: CampaignPoint[];
  };
}

export interface WalletResult {
  address: string;
  success: boolean;
  data?: PointsResponse['data'];
  error?: string;
}

