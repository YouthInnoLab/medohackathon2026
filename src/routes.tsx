import type { ReactNode } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import GoalInput from './pages/GoalInput';
import QuestDetails from './pages/QuestDetails';
import Inventory from './pages/Inventory';
import Guilds from './pages/Guilds';
import Progress from './pages/Progress';
import Settings from './pages/Settings';
import Admin from './pages/Admin';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
  /** Accessible without login. Routes without this flag require authentication. Has no effect when RouteGuard is not in use. */
  public?: boolean;
}

export const routes: RouteConfig[] = [
  {
    name: 'Login',
    path: '/login',
    element: <Login />,
    public: true,
  },
  {
    name: 'Dashboard',
    path: '/',
    element: <Dashboard />,
  },
  {
    name: 'Dashboard',
    path: '/dashboard',
    element: <Dashboard />,
  },
  {
    name: 'Create Quest',
    path: '/goal-input',
    element: <GoalInput />,
  },
  {
    name: 'Quest Details',
    path: '/quest/:questId',
    element: <QuestDetails />,
  },
  {
    name: 'Inventory',
    path: '/inventory',
    element: <Inventory />,
  },
  {
    name: 'Guilds',
    path: '/guilds',
    element: <Guilds />,
  },
  {
    name: 'Progress',
    path: '/progress',
    element: <Progress />,
  },
  {
    name: 'Settings',
    path: '/settings',
    element: <Settings />,
  },
  {
    name: 'Admin',
    path: '/admin',
    element: <Admin />,
  },
];
