-- Create user role enum
CREATE TYPE public.user_role AS ENUM ('user', 'admin');

-- Create profiles table
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  email text,
  role user_role NOT NULL DEFAULT 'user',
  level integer NOT NULL DEFAULT 1,
  total_xp integer NOT NULL DEFAULT 0,
  current_level_xp integer NOT NULL DEFAULT 0,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create attributes table (static reference data)
CREATE TABLE attributes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  icon text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create user_attributes table (user's attribute values)
CREATE TABLE user_attributes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  attribute_id uuid NOT NULL REFERENCES attributes(id) ON DELETE CASCADE,
  value integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, attribute_id)
);

-- Create quests table
CREATE TABLE quests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  category text NOT NULL,
  difficulty text NOT NULL DEFAULT 'medium',
  total_xp integer NOT NULL DEFAULT 0,
  bonus_xp integer NOT NULL DEFAULT 50,
  attribute_id uuid REFERENCES attributes(id),
  status text NOT NULL DEFAULT 'active',
  total_days integer NOT NULL DEFAULT 7,
  days_completed integer NOT NULL DEFAULT 0,
  current_streak integer NOT NULL DEFAULT 0,
  failed_attempts integer NOT NULL DEFAULT 0,
  is_boss_battle boolean NOT NULL DEFAULT false,
  boss_consecutive_days integer NOT NULL DEFAULT 0,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create quest_tasks table
CREATE TABLE quest_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quest_id uuid NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
  day_number integer NOT NULL,
  title text NOT NULL,
  description text,
  xp_reward integer NOT NULL DEFAULT 20,
  is_completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(quest_id, day_number)
);

-- Create quest_completions table (history tracking)
CREATE TABLE quest_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  quest_id uuid NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
  task_id uuid REFERENCES quest_tasks(id) ON DELETE CASCADE,
  xp_earned integer NOT NULL DEFAULT 0,
  completed_at timestamptz NOT NULL DEFAULT now()
);

-- Create inventory_items table (static reference data)
CREATE TABLE inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  item_type text NOT NULL,
  unlock_level integer NOT NULL DEFAULT 1,
  image_url text,
  is_rare boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create user_inventory table
CREATE TABLE user_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES inventory_items(id) ON DELETE CASCADE,
  is_equipped boolean NOT NULL DEFAULT false,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, item_id)
);

-- Create guilds table
CREATE TABLE guilds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  owner_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  max_members integer NOT NULL DEFAULT 10,
  total_xp integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create guild_members table
CREATE TABLE guild_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guild_id uuid NOT NULL REFERENCES guilds(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(guild_id, user_id)
);

-- Create guild_quests table
CREATE TABLE guild_quests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guild_id uuid NOT NULL REFERENCES guilds(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  total_xp integer NOT NULL DEFAULT 100,
  required_completions integer NOT NULL DEFAULT 1,
  current_completions integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

-- Create daily_quests table
CREATE TABLE daily_quests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  quest_id uuid REFERENCES quests(id) ON DELETE CASCADE,
  task_id uuid REFERENCES quest_tasks(id) ON DELETE CASCADE,
  title text NOT NULL,
  xp_reward integer NOT NULL DEFAULT 15,
  is_completed boolean NOT NULL DEFAULT false,
  quest_date date NOT NULL DEFAULT CURRENT_DATE,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, quest_date, task_id)
);

-- Create helper function for role checking
CREATE OR REPLACE FUNCTION has_role(uid uuid, role_name text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM profiles p
    WHERE p.id = uid AND p.role = role_name::user_role
  );
$$;

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    NEW.email,
    'user'::public.user_role
  );
  RETURN NEW;
END;
$$;

-- Create trigger for new user
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Create function to calculate XP required for next level
CREATE OR REPLACE FUNCTION calculate_xp_for_level(level_num integer)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT 100 + (level_num - 1) * 50;
$$;

-- Create function to update user level based on XP
CREATE OR REPLACE FUNCTION update_user_level(p_user_id uuid, p_xp_gained integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_current_level integer;
  v_total_xp integer;
  v_current_level_xp integer;
  v_xp_needed integer;
BEGIN
  SELECT level, total_xp, current_level_xp
  INTO v_current_level, v_total_xp, v_current_level_xp
  FROM profiles
  WHERE id = p_user_id;

  v_total_xp := v_total_xp + p_xp_gained;
  v_current_level_xp := v_current_level_xp + p_xp_gained;

  LOOP
    v_xp_needed := calculate_xp_for_level(v_current_level);
    
    IF v_current_level_xp >= v_xp_needed THEN
      v_current_level := v_current_level + 1;
      v_current_level_xp := v_current_level_xp - v_xp_needed;
    ELSE
      EXIT;
    END IF;
  END LOOP;

  UPDATE profiles
  SET 
    level = v_current_level,
    total_xp = v_total_xp,
    current_level_xp = v_current_level_xp,
    updated_at = now()
  WHERE id = p_user_id;
END;
$$;

-- RLS Policies for profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins have full access to profiles" ON profiles
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id)
  WITH CHECK (role IS NOT DISTINCT FROM (SELECT role FROM profiles WHERE id = auth.uid()));

-- RLS Policies for attributes (public read)
ALTER TABLE attributes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view attributes" ON attributes
  FOR SELECT TO authenticated USING (true);

-- RLS Policies for user_attributes
ALTER TABLE user_attributes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own attributes" ON user_attributes
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own attributes" ON user_attributes
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own attributes" ON user_attributes
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- RLS Policies for quests
ALTER TABLE quests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own quests" ON quests
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own quests" ON quests
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own quests" ON quests
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own quests" ON quests
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- RLS Policies for quest_tasks
ALTER TABLE quest_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view tasks for their quests" ON quest_tasks
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM quests WHERE quests.id = quest_tasks.quest_id AND quests.user_id = auth.uid())
  );

CREATE POLICY "Users can insert tasks for their quests" ON quest_tasks
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM quests WHERE quests.id = quest_tasks.quest_id AND quests.user_id = auth.uid())
  );

CREATE POLICY "Users can update tasks for their quests" ON quest_tasks
  FOR UPDATE TO authenticated USING (
    EXISTS (SELECT 1 FROM quests WHERE quests.id = quest_tasks.quest_id AND quests.user_id = auth.uid())
  );

-- RLS Policies for quest_completions
ALTER TABLE quest_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own completions" ON quest_completions
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own completions" ON quest_completions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- RLS Policies for inventory_items (public read)
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view inventory items" ON inventory_items
  FOR SELECT TO authenticated USING (true);

-- RLS Policies for user_inventory
ALTER TABLE user_inventory ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own inventory" ON user_inventory
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own inventory" ON user_inventory
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own inventory" ON user_inventory
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- RLS Policies for guilds
ALTER TABLE guilds ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view guilds" ON guilds
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can create guilds" ON guilds
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Guild owners can update their guilds" ON guilds
  FOR UPDATE TO authenticated USING (auth.uid() = owner_id);

CREATE POLICY "Guild owners can delete their guilds" ON guilds
  FOR DELETE TO authenticated USING (auth.uid() = owner_id);

-- RLS Policies for guild_members
ALTER TABLE guild_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view guild members" ON guild_members
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can join guilds" ON guild_members
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave guilds" ON guild_members
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- RLS Policies for guild_quests
ALTER TABLE guild_quests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Guild members can view guild quests" ON guild_quests
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM guild_members WHERE guild_members.guild_id = guild_quests.guild_id AND guild_members.user_id = auth.uid())
  );

-- RLS Policies for daily_quests
ALTER TABLE daily_quests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own daily quests" ON daily_quests
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own daily quests" ON daily_quests
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own daily quests" ON daily_quests
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Create public view for profiles
CREATE VIEW public_profiles AS
  SELECT id, username, level, total_xp, avatar_url, role FROM profiles;