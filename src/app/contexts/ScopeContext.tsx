import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { PROJECTS, CHANNELS, LANGUAGES } from '../data';

const DEFAULT_CHANNEL = CHANNELS.find(c => c.isDefault) ?? CHANNELS[0];

interface ScopeContextValue {
  selectedProjectIds: string[];
  allProjectsSelected: boolean;
  toggleProject: (id: string) => void;
  selectAllProjects: () => void;
  selectedChannelId: string;
  setChannel: (id: string) => void;
  selectedLanguageId: string;
  setLanguage: (id: string) => void;
}

const ScopeContext = createContext<ScopeContextValue | null>(null);

export function ScopeProvider({ children }: { children: ReactNode }) {
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>(() =>
    PROJECTS.map(p => p.id)
  );
  const [selectedChannelId, setSelectedChannelId] = useState(DEFAULT_CHANNEL.id);
  const [selectedLanguageId, setSelectedLanguageId] = useState(LANGUAGES[0].id);

  const toggleProject = useCallback((id: string) => {
    setSelectedProjectIds(prev => {
      const next = prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id];
      return next.length === 0 ? prev : next;
    });
  }, []);

  const selectAllProjects = useCallback(() => {
    setSelectedProjectIds(PROJECTS.map(p => p.id));
  }, []);

  return (
    <ScopeContext.Provider
      value={{
        selectedProjectIds,
        allProjectsSelected: selectedProjectIds.length === PROJECTS.length,
        toggleProject,
        selectAllProjects,
        selectedChannelId,
        setChannel: setSelectedChannelId,
        selectedLanguageId,
        setLanguage: setSelectedLanguageId,
      }}
    >
      {children}
    </ScopeContext.Provider>
  );
}

export function useScope() {
  const context = useContext(ScopeContext);
  if (!context) {
    throw new Error('useScope must be used within ScopeProvider');
  }
  return context;
}
