// User and Profile Types
export type UserRole = 'user' | 'admin';

export interface Profile {
  id: string;
  username: string;
  email: string | null;
  role: UserRole;
  level: number;
  total_xp: number;
  current_level_xp: number;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

// Attribute Types
export interface Attribute {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  created_at: string;
}

export interface UserAttribute {
  id: string;
  user_id: string;
  attribute_id: string;
  value: number;
  created_at: string;
  updated_at: string;
  attribute?: Attribute;
}

// Quest Types
export type QuestStatus = 'active' | 'completed' | 'failed' | 'expired';
export type QuestDifficulty = 'easy' | 'medium' | 'hard';
export type QuestCategory = 'Learning' | 'Fitness' | 'Mindfulness' | 'Creativity' | 'Other';

export interface Quest {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: QuestCategory;
  difficulty: QuestDifficulty;
  total_xp: number;
  bonus_xp: number;
  attribute_id: string | null;
  status: QuestStatus;
  total_days: number;
  days_completed: number;
  current_streak: number;
  failed_attempts: number;
  is_boss_battle: boolean;
  boss_consecutive_days: number;
  started_at: string;
  completed_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  attribute?: Attribute;
  tasks?: QuestTask[];
}

export interface QuestTask {
  id: string;
  quest_id: string;
  day_number: number;
  title: string;
  description: string | null;
  xp_reward: number;
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface QuestCompletion {
  id: string;
  user_id: string;
  quest_id: string;
  task_id: string | null;
  xp_earned: number;
  completed_at: string;
}

// Daily Quest Types
export interface DailyQuest {
  id: string;
  user_id: string;
  quest_id: string | null;
  task_id: string | null;
  title: string;
  xp_reward: number;
  is_completed: boolean;
  quest_date: string;
  completed_at: string | null;
  created_at: string;
}

// Inventory Types
export type ItemType = 'avatar' | 'map' | 'effect' | 'badge';

export interface InventoryItem {
  id: string;
  name: string;
  description: string | null;
  item_type: ItemType;
  unlock_level: number;
  image_url: string | null;
  is_rare: boolean;
  created_at: string;
}

export interface UserInventory {
  id: string;
  user_id: string;
  item_id: string;
  is_equipped: boolean;
  unlocked_at: string;
  item?: InventoryItem;
}

// Guild Types
export interface Guild {
  id: string;
  name: string;
  description: string | null;
  owner_id: string;
  max_members: number;
  total_xp: number;
  created_at: string;
  updated_at: string;
  member_count?: number;
  is_member?: boolean;
}

export interface GuildMember {
  id: string;
  guild_id: string;
  user_id: string;
  joined_at: string;
  profile?: Profile;
}

export interface GuildQuest {
  id: string;
  guild_id: string;
  title: string;
  description: string | null;
  total_xp: number;
  required_completions: number;
  current_completions: number;
  status: string;
  created_at: string;
  completed_at: string | null;
}

// Form Types
export interface QuestGenerationRequest {
  goal: string;
  category?: QuestCategory;
  difficulty?: QuestDifficulty;
}

export interface QuestGenerationResponse {
  success: boolean;
  quest: Quest & { tasks: QuestTask[] };
}

// Stats and Analytics Types
export interface UserStats {
  total_quests: number;
  completed_quests: number;
  active_quests: number;
  current_streak: number;
  longest_streak: number;
  total_xp_earned: number;
  level: number;
  attributes: UserAttribute[];
}

export interface XPHistoryPoint {
  date: string;
  xp: number;
  cumulative_xp: number;
}

export interface AttributeHistoryPoint {
  date: string;
  attribute_name: string;
  value: number;
}

// Level Calculation
export interface LevelInfo {
  current_level: number;
  current_xp: number;
  xp_for_next_level: number;
  progress_percentage: number;
  total_xp: number;
}

// Notification Types
export interface Notification {
  id: string;
  type: 'level_up' | 'quest_complete' | 'boss_battle' | 'guild_invite' | 'achievement';
  title: string;
  message: string;
  data?: Record<string, unknown>;
  read: boolean;
  created_at: string;
}
