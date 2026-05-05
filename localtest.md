Download & Local Setup Instructions
Zip File Location: /workspace/app-bfmyvfacjzsx/mindful-habit-rpg.zip (235 KB)

Local Setup Steps:
Extract the zip file to your desired location

Install dependencies:

cd app-bfmyvfacjzsx
pnpm install
# or
npm install
Environment variables are already configured in .env file:

VITE_SUPABASE_URL: Your Supabase project URL
VITE_SUPABASE_ANON_KEY: Public anonymous key
SUPABASE_SERVICE_KEY: Service role key (for admin scripts only)
Run the development server:

npm run dev
The app will be available at http://localhost:5173

Login credentials:

Admin Account:
Username: admin
Password: Admin@2026!Secure#RPG$Quest%789
Or create a new user by clicking "Sign up" on the login page
What's Included:
✅ Complete source code (all pages, components, layouts)
✅ Supabase configuration and Edge Functions
✅ Database schema and migrations (already applied to your Supabase project)
✅ TypeScript types and interfaces
✅ Tailwind CSS configuration with Minimal design system
✅ Admin account creation script (scripts/create-admin.ts)
✅ All UI components from shadcn/ui

What's NOT Included (to reduce size):
❌ node_modules/ - You need to run npm install after extraction
❌ dist/ - Build output (generated when you run npm run build)
❌ .git/ - Git history

Testing the App Locally:
Create a quest:

Navigate to "Create Quest"
Enter a goal like "Learn React hooks"
Select category and difficulty
Click "Generate Quest"
Complete tasks:

Go to Dashboard
Check off tasks in "Today's Quests"
Watch your XP and level increase
Explore features:

View your Inventory for unlockable rewards
Join or create a Guild
Check your Progress analytics
Access Admin panel (if logged in as admin)
Notes:
The Supabase database is already set up and populated with initial data
AI quest generation requires an OpenAI API key (add as Supabase secret OPENAI_API_KEY)
Without OpenAI key, the system uses fallback template-based quest generation
All data is stored in your Supabase project, so it persists across sessions