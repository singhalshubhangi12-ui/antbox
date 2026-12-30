import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';
import { DEMO_POLICIES, SIMULATED_TRUST_METRICS } from '../data/demoData';

const AppContext = createContext(null);
const USER_STORAGE_KEY = 'trustflow_user_v1';

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [dataFilter, setDataFilter] = useState('all'); // 'all' | 'demo' | 'real'
  const [tickets, setTickets] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [policies, setPolicies] = useState(DEMO_POLICIES);
  const [dashboardStats, setDashboardStats] = useState({
    sourceTypeFilter: 'all',
    totalTickets: 0,
    ticketsAnalysed: 0,
    approvedRecommendations: 0,
    rejectedRecommendations: 0,
    editedRecommendations: 0,
    ticketsAwaitingReview: 0,
    totalReviewed: 0,
    humanOverrideRate: 0,
    approvalRate: 0,
    uncertainCases: 0,
    correctedRecommendations: 0,
    ticketVolumeBySource: { demo: 0, real: 0 },
    confidenceDistribution: [],
    recentActivity: [],
  });
  const [health, setHealth] = useState({
    status: 'connecting',
    storageMode: 'unknown',
    aiConfigured: false,
    aiProvider: 'simulated',
  });
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshData = useCallback(
    async (activeFilter = dataFilter) => {
      setLoading(true);
      try {
        const [hRes, tRes, aRes, sRes, pRes] = await Promise.all([
          api.fetchHealth(),
          api.fetchTickets({ sourceType: activeFilter }),
          api.fetchAuditLogs({ sourceType: activeFilter }),
          api.fetchDashboardStats(activeFilter),
          api.fetchPolicies(),
        ]);
        setHealth(hRes);
        setTickets(tRes.tickets || []);
        setAuditLogs(aRes.auditLogs || []);
        setDashboardStats(sRes);
        if (pRes) setPolicies(pRes);
      } catch (err) {
        addToast(err.message || 'Could not reach backend API.', 'error');
      } finally {
        setLoading(false);
      }
    },
    [dataFilter, addToast]
  );

  useEffect(() => {
    refreshData(dataFilter);
  }, [dataFilter, refreshData]);

  const persistUser = (nextUser) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  };

  const login = ({ email, name = 'Ananya Sharma', isDemo = false }) => {
    const nextUser = {
      email: email || 'lead@trustflow.ai',
      name,
      role: 'Customer Support Team Lead',
      teamName: isDemo ? 'Refunds & Escalations Team' : '',
      onboardingComplete: false,
    };
    persistUser(nextUser);
    addToast(isDemo ? 'Signed in with Demo Account.' : 'Signed in successfully.', 'success');
    return nextUser;
  };

  const completeOnboarding = (teamName) => {
    if (!user) return;
    const updated = {
      ...user,
      teamName: teamName || 'Refunds & Escalations Team',
      onboardingComplete: true,
    };
    persistUser(updated);
    addToast(`Welcome to TrustFlow AI, ${updated.teamName}!`, 'success');
  };

  const logout = () => {
    persistUser(null);
    addToast('Signed out.', 'info');
  };

  const createAndAnalyzeTicket = async (ticketPayload) => {
    const created = await api.createTicket(ticketPayload);
    const analyzed = await api.analyzeTicketById(created.ticket.ticketId);
    await refreshData(dataFilter);
    return analyzed.ticket;
  };

  const analyzeExistingTicket = async (ticketId) => {
    const analyzed = await api.analyzeTicketById(ticketId);
    await refreshData(dataFilter);
    return analyzed.ticket;
  };

  const submitReview = async (ticketId, { action, finalDecision, correctionReason }) => {
    const performedBy = user?.name ? `${user.name} (${user.role})` : 'Ananya Sharma (Team Lead)';
    const body = {
      finalRecommendation: finalDecision,
      correctionReason,
      performedBy,
    };

    let res;
    if (action === 'Approved') {
      res = await api.approveTicket(ticketId, body);
      addToast(`Ticket ${ticketId} approved and logged in Audit Trail.`, 'success');
    } else if (action === 'Rejected') {
      res = await api.rejectTicket(ticketId, body);
      addToast(
        'Your correction has been recorded. Human feedback helps improve future recommendations.',
        'info'
      );
    } else {
      res = await api.correctTicket(ticketId, body);
      addToast(
        'Your correction has been recorded. Human feedback helps improve future recommendations.',
        'info'
      );
    }

    await refreshData(dataFilter);
    return res;
  };

  const deleteTicket = async (ticketId) => {
    await api.deleteTicket(ticketId);
    addToast(`Ticket ${ticketId} deleted.`, 'info');
    await refreshData(dataFilter);
  };

  const resetDemoData = async () => {
    await api.resetDemoOnly();
    await refreshData(dataFilter);
    addToast('Demo records reset. Real user records were preserved.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        user,
        dataFilter,
        setDataFilter,
        tickets,
        auditLogs,
        policies,
        dashboardStats,
        trustMetrics: SIMULATED_TRUST_METRICS,
        health,
        loading,
        toasts,
        addToast,
        dismissToast,
        login,
        completeOnboarding,
        logout,
        createAndAnalyzeTicket,
        analyzeExistingTicket,
        submitReview,
        deleteTicket,
        resetDemoData,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
