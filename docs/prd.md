# Requirements Document

## 1. Application Overview

### 1.1 Application Name
Mindful Habit RPG

### 1.2 Application Description
A gamified habit tracker that transforms personal goals into dynamic RPG quests through an AI Coach system. Users experience personal growth as a leveling system in a fantasy-themed world, where completing habits earns XP, unlocks attributes, and progresses through quest lines.

## 2. Users and Usage Scenarios

### 2.1 Target Users
Individuals seeking to build consistent habits through gamification, including students, professionals, and personal development enthusiasts who enjoy RPG-style progression systems.

### 2.2 Core Usage Scenarios
- User inputs a personal goal and the AI Coach generates a 7-day quest line with daily tasks
- User completes daily habit tasks to earn XP and level up their character
- User tracks attribute growth based on habit categories
- User receives automated daily quests each morning
- User unlocks visual rewards and new map regions as they progress

## 3. Page Structure and Functionality

### 3.1 Page Structure
```
- Registration/Login Page
- Dashboard (Main Hub)
  - Character Profile Panel
  - Active Quests Panel
  - Daily Quest Feed
  - Attribute Stats Display
- Goal Input Page
- Quest Details Page
- Inventory & Rewards Page
- Progress History Page
- Settings Page
```

### 3.2 Registration/Login Page
Provides user authentication with email and password, supporting new user registration and returning user login.

### 3.3 Dashboard (Main Hub)
**Character Profile Panel**
- Display user avatar with current level
- Show total XP and progress bar to next level
- Display current attribute stats: Intellect, Strength, Spirit, Creativity

**Active Quests Panel**
- List all active quest lines with completion status
- Show quest difficulty level and total XP reward
- Display days remaining for time-limited quests
- Allow users to mark individual quest tasks as complete

**Daily Quest Feed**
- Display today's auto-generated quests from AI Coach
- Show XP reward for each daily task
- Provide quick-complete buttons with visual feedback

**Attribute Stats Display**
- Show four core attributes with numerical values and visual bars
- Display recent attribute gains from completed habits

### 3.4 Goal Input Page
**Goal Submission Form**
- Text input field for user to describe their goal
- Optional category selection: Learning, Fitness, Mindfulness, Creativity, Other
- Optional difficulty preference: Easy, Medium, Hard
- Submit button to send goal to AI Coach

**AI Processing Feedback**
- Display loading animation while AI generates quest line
- Show generated 7-day quest line with daily tasks
- Display total XP rewards and attribute bonuses
- Allow user to accept or regenerate the quest line

### 3.5 Quest Details Page
**Quest Information**
- Display quest title and AI-generated narrative description
- Show quest type and associated attribute
- List all daily tasks with checkboxes
- Display XP rewards for each task and total quest XP

**Progress Tracking**
- Show completion percentage with visual progress bar
- Display days completed vs total days
- Show streak counter for consecutive completions

**Completion Actions**
- Mark individual tasks as complete with immediate XP gain animation
- Complete entire quest to unlock bonus rewards

### 3.6 Inventory & Rewards Page
**Visual Rewards Collection**
- Display unlocked avatar customizations
- Show unlocked map regions with visual previews
- List earned badges and achievements
- Display particle effect unlocks

**Reward Application**
- Allow users to equip avatar items
- Enable users to view unlocked map regions

### 3.7 Progress History Page
**Historical Data**
- Display calendar view of completed quests
- Show XP gain chart over time
- List attribute growth history
- Display total quests completed and current streak

### 3.8 Settings Page
**User Preferences**
- Modify daily quest generation time (default 6:00 AM)
- Adjust AI Coach persona preference
- Configure notification settings
- Manage account information

## 4. Business Rules and Logic

### 4.1 AI Coach System
**AI Persona**
The AI Coach operates as a wise sage character who speaks in encouraging, fantasy-themed language. The AI processes user goals through a structured prompt system to generate actionable quest lines.

**Quest Generation Logic**
- User submits a goal (e.g., Learn Python)
- AI analyzes the goal and breaks it into 7 daily micro-tasks
- Each task is assigned XP based on estimated difficulty (10-50 XP per task)
- Tasks are sequenced to build progressively on each other
- AI generates a narrative wrapper to make tasks feel like RPG quests

**System Prompt Structure**
The AI uses the following logic:
- Identify the goal category and map to primary attribute
- Break goal into 7 achievable daily actions
- Assign XP rewards: Easy tasks (10-20 XP), Medium tasks (25-35 XP), Hard tasks (40-50 XP)
- Generate quest title and narrative description in fantasy tone
- Ensure tasks are specific, measurable, and time-bound

### 4.2 XP and Leveling System
**XP Calculation**
- Level 1 to 2: 100 XP
- Each subsequent level requires 50 additional XP (Level 2 to 3: 150 XP, Level 3 to 4: 200 XP, etc.)
- Daily quests award 10-50 XP per task
- Quest line completion awards 50 bonus XP

**Leveling Rewards**
- Every level up unlocks 1 avatar customization item
- Every 5 levels unlocks a new map region
- Every 10 levels unlocks a special particle effect

### 4.3 Attribute System
**Attribute Mapping**
- Reading, Learning, Study habits → Intellect
- Exercise, Sports, Physical activity habits → Strength
- Meditation, Journaling, Reflection habits → Spirit
- Art, Music, Writing habits → Creativity

**Attribute Growth**
- Completing a habit task increases the associated attribute by 1-3 points
- Attribute values are displayed numerically (0-999)
- Higher attributes unlock attribute-specific visual effects

### 4.4 Daily Quest Automation
**Automated Generation**
- System triggers AI quest generation daily at 6:00 AM (user-configurable)
- AI selects from active quest lines to populate daily feed
- If no active quests exist, AI generates maintenance quests based on user history
- Daily quests expire at midnight and are replaced the next morning

### 4.5 Sticky Features
**Boss Battle System**
- When a user fails a quest 3 times, it transforms into a Boss Battle
- Boss Battles require 3 consecutive days of completion to defeat
- Defeating a boss awards 3x normal XP and a rare reward

**Social Guild System**
- Users can join guilds with up to 10 members
- Guild members can share collaborative quests
- Completing guild quests awards bonus XP to all participants
- Guilds have shared progress boards and achievement tracking

**Adaptive AI Coaching**
- AI tracks user completion patterns and adjusts quest difficulty
- AI sends personalized encouragement messages after streaks or failures
- AI suggests new goal categories based on user preferences

## 5. Exception and Boundary Conditions

| Scenario | Handling |
|----------|----------|
| User submits vague goal | AI requests clarification or generates a generic quest line with option to regenerate |
| User fails to complete daily quest | Quest remains available until midnight, then marked as failed; no XP penalty |
| User completes quest early | Bonus XP awarded (10% of total quest XP) |
| User reaches maximum attribute value (999) | Attribute continues to track but visual display caps at 999 |
| AI generation fails | Display error message and allow user to retry or submit a support request |
| User has no active quests at 6:00 AM | AI generates a single maintenance quest based on user's most frequent habit category |
| User attempts to complete same task multiple times | System prevents duplicate completions within the same day |

## 6. Acceptance Criteria

1. User can register and login successfully
2. User can input a goal and receive a 7-day AI-generated quest line within 10 seconds
3. User can view all active quests on the dashboard with accurate completion status
4. User can mark quest tasks as complete and see immediate XP gain with visual feedback
5. User levels up when reaching the required XP threshold, with level-up animation displayed
6. User attributes increase correctly based on completed habit categories
7. Daily quests are automatically generated at the configured time (default 6:00 AM)
8. User can view and equip unlocked rewards in the Inventory page
9. User can view historical progress data including XP chart and attribute growth
10. Boss Battle triggers after 3 failed attempts on the same quest
11. Guild system allows users to join and complete collaborative quests
12. AI Coach adjusts quest difficulty based on user completion patterns

## 7. Out of Scope for This Release

- Multiplayer real-time battles or PvP features
- In-app purchases or monetization systems
- Integration with external fitness trackers or wearables
- Voice-based quest input or AI voice responses
- Advanced analytics dashboard for habit trends
- Mobile native app versions (iOS/Android)
- Multi-language support beyond English
- Custom AI persona creation by users
- Quest sharing to external social media platforms