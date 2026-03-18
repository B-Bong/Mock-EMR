import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { PatientSubmission, PatientStatus, AppState, AppActions } from '../types';
import { apiService } from '../services/api';
import { parseSubmissions } from '../services/parser';
import { sortPatientQueue } from '../utils/helpers';

interface AppContextValue extends AppState, AppActions {}

const AppContext = createContext<AppContextValue | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [submissions, setSubmissions] = useState<PatientSubmission[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState<boolean>(true);
  const [newRedFlags, setNewRedFlags] = useState<PatientSubmission[]>([]);

  /**
   * Fetch submissions from API
   */
  const fetchSubmissions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const rawData = await apiService.fetchSubmissions();
      const parsedData = parseSubmissions(rawData);
      const sortedData = sortPatientQueue(parsedData);
      
      // Detect new red flags
      setSubmissions(prev => {
        const existingIds = new Set(prev.map(s => s.id));
        const newPatients = sortedData.filter(p => p.isRedFlag && !existingIds.has(p.id));
        
        if (newPatients.length > 0) {
          setNewRedFlags(curr => [...curr, ...newPatients]);
        }
        
        return sortedData;
      });
      
      setLastRefresh(new Date());
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      console.error('Failed to fetch submissions:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Move patient to front of queue (Attend First)
   */
  const attendFirst = useCallback((id: number) => {
    setSubmissions(prev => {
      const updated = prev.map(sub =>
        sub.id === id
          ? { ...sub, isPriority: true, status: 'In Progress' as PatientStatus }
          : sub
      );
      return sortPatientQueue(updated);
    });
    
    // Future: API call to persist priority
    apiService.setPriority(id, true);
  }, []);

  /**
   * Remove red-flag and priority status
   */
  const markNotUrgent = useCallback((id: number) => {
    setSubmissions(prev => {
      const updated = prev.map(sub =>
        sub.id === id
          ? { ...sub, isPriority: false, isRedFlag: false }
          : sub
      );
      return sortPatientQueue(updated);
    });
    
    // Future: API call to remove red-flag
    apiService.removeRedFlag(id);
  }, []);

  /**
   * Update patient status
   */
  const updateStatus = useCallback((id: number, status: PatientStatus) => {
    setSubmissions(prev => {
      const updated = prev.map(sub =>
        sub.id === id ? { ...sub, status } : sub
      );
      return sortPatientQueue(updated);
    });
    
    // Future: API call to persist status
    apiService.updateStatus(id, status);
  }, []);

  /**
   * Toggle auto-refresh
   */
  const toggleAutoRefresh = useCallback(() => {
    setAutoRefreshEnabled(prev => !prev);
  }, []);

  /**
   * Manual refresh
   */
  const manualRefresh = useCallback(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  /**
   * Dismiss red flag notification
   */
  const dismissRedFlag = useCallback((id: number) => {
    setNewRedFlags(prev => prev.filter(p => p.id !== id));
  }, []);

  /**
   * Dismiss all red flag notifications
   */
  const dismissAllRedFlags = useCallback(() => {
    setNewRedFlags([]);
  }, []);

  /**
   * Auto-refresh every 30 seconds
   */
  useEffect(() => {
    if (!autoRefreshEnabled) return;

    const intervalId = setInterval(() => {
      fetchSubmissions();
    }, 30000); // 30 seconds

    return () => clearInterval(intervalId);
  }, [autoRefreshEnabled, fetchSubmissions]);

  /**
   * Initial fetch on mount
   */
  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const value: AppContextValue = {
    submissions,
    loading,
    error,
    lastRefresh,
    autoRefreshEnabled,
    newRedFlags,
    fetchSubmissions,
    attendFirst,
    markNotUrgent,
    updateStatus,
    toggleAutoRefresh,
    manualRefresh,
    dismissRedFlag,
    dismissAllRedFlags
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/**
 * Hook to access app context
 */
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
