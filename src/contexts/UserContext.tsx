import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Badge } from '../types';

interface UserContextType {
  user: User | null;
  updateUser: (updates: Partial<User>) => void;
  addXP: (amount: number) => void;
  addBadge: (badge: Badge) => void;
  completeLesson: (lessonId: number) => void;
  completeGame: (gameId: string) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

const withBadge = (user: User, badge: Badge): User =>
  user.badges.some(b => b.id === badge.id) ? user : { ...user, badges: [...user.badges, badge] };

export const UserProvider: React.FC<{ children: React.ReactNode; initialUser: User | null }> = ({ 
  children, 
  initialUser 
}) => {
  const [user, setUser] = useState<User | null>(initialUser);

  useEffect(() => {
    if (user) {
      localStorage.setItem('aiLearningUser', JSON.stringify(user));
    }
  }, [user]);

  // Always build on the latest user, so several updates in a row don't overwrite each other.
  const changeUser = (change: (current: User) => User) => {
    setUser(current => (current ? change(current) : current));
  };

  const updateUser = (updates: Partial<User>) => {
    changeUser(current => ({ ...current, ...updates }));
  };

  const addBadge = (badge: Badge) => {
    changeUser(current => withBadge(current, badge));
  };

  const addXP = (amount: number) => {
    changeUser(current => {
      const xp = current.xp + amount;
      const updated = { ...current, xp, level: Math.floor(xp / 100) + 1 };

      // Check for milestone badges
      if (xp < 100) return updated;
      return withBadge(updated, {
        id: 'xp-milestone-100',
        name: 'XP Master',
        description: 'Earned 100 XP!',
        icon: '🏆',
        unlockedAt: new Date()
      });
    });
  };

  const completeLesson = (lessonId: number) => {
    changeUser(current => {
      if (current.completedLessons.includes(lessonId)) return current;

      const completedLessons = [...current.completedLessons, lessonId];
      const updated = { ...current, completedLessons };

      // First lesson badge
      if (completedLessons.length > 1) return updated;
      return withBadge(updated, {
        id: 'first-lesson',
        name: 'First Steps',
        description: 'Completed your first lesson!',
        icon: '🌟',
        unlockedAt: new Date()
      });
    });
  };

  const completeGame = (gameId: string) => {
    changeUser(current =>
      current.completedGames.includes(gameId)
        ? current
        : { ...current, completedGames: [...current.completedGames, gameId] }
    );
  };

  return (
    <UserContext.Provider value={{
      user,
      updateUser,
      addXP,
      addBadge,
      completeLesson,
      completeGame
    }}>
      {children}
    </UserContext.Provider>
  );
};