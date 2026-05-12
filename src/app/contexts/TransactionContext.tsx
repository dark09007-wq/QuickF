import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { transactionApi, withdrawalApi } from "../../utils/api";

export interface Transaction {
  id: number;
  projectName: string;
  clientName: string;
  amount: number;
  date: string;
  status: "paid" | "pending";
  freelancerEmail: string;
}

export interface Withdrawal {
  id: number;
  amount: number;
  method: string;
  accountDetails: string;
  date: string;
  status: "pending" | "processing" | "completed" | "cancelled";
  freelancerEmail: string;
}

interface TransactionContextType {
  transactions: Transaction[];
  withdrawals: Withdrawal[];
  addTransaction: (transaction: Omit<Transaction, "id">) => Promise<void>;
  addWithdrawal: (withdrawal: Omit<Withdrawal, "id">) => Promise<void>;
  getFreelancerTransactions: (freelancerEmail: string) => Transaction[];
  getFreelancerWithdrawals: (freelancerEmail: string) => Withdrawal[];
  getTotalEarnings: (freelancerEmail: string) => number;
  getMonthlyEarnings: (freelancerEmail: string) => number;
  getPendingPayments: (freelancerEmail: string) => number;
  getTotalWithdrawn: (freelancerEmail: string) => number;
  getAvailableBalance: (freelancerEmail: string) => number;
  refreshTransactions: () => Promise<void>;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

// Generate realistic transaction history for freelancers
const generateTransactionHistory = (): Transaction[] => {
  const transactions: Transaction[] = [];
  let transactionId = 1;

  // Carlo Santos - 3 projects
  const carloProjects = [
    { name: "E-commerce Platform", client: "Tech Solutions Inc", amount: 180000, months: 1 },
    { name: "Mobile Banking App", client: "First National Bank", amount: 250000, months: 2 },
    { name: "Inventory System", client: "Retail Corp", amount: 120000, months: 1 },
  ];

  carloProjects.forEach((project, idx) => {
    const date = new Date(2026, 4 - project.months, Math.floor(Math.random() * 28) + 1);
    transactions.push({
      id: transactionId++,
      projectName: project.name,
      clientName: project.client,
      amount: project.amount,
      date: date.toISOString().split('T')[0],
      status: idx < 1 ? "pending" : "paid",
      freelancerEmail: "carlosantos@gmail.com"
    });
  });

  // Maria Reyes - 4 projects
  const mariaProjects = [
    { name: "Microservices Architecture", client: "Tech Giants", amount: 320000, months: 1 },
    { name: "Database Migration", client: "Data Systems", amount: 180000, months: 2 },
    { name: "API Gateway Setup", client: "Cloud Solutions", amount: 145000, months: 1 },
    { name: "Backend Optimization", client: "Performance Co", amount: 120000, months: 2 },
  ];

  mariaProjects.forEach((project, idx) => {
    const date = new Date(2026, 4 - project.months, Math.floor(Math.random() * 28) + 1);
    transactions.push({
      id: transactionId++,
      projectName: project.name,
      clientName: project.client,
      amount: project.amount,
      date: date.toISOString().split('T')[0],
      status: idx < 1 ? "pending" : "paid",
      freelancerEmail: "mariareyes@gmail.com"
    });
  });

  // Roberto Garcia - 3 projects
  const robertoProjects = [
    { name: "AWS Cloud Migration", client: "Enterprise Corp", amount: 350000, months: 1 },
    { name: "Infrastructure as Code", client: "DevOps Co", amount: 220000, months: 2 },
    { name: "Kubernetes Setup", client: "Container Inc", amount: 190000, months: 1 },
  ];

  robertoProjects.forEach((project, idx) => {
    const date = new Date(2026, 4 - project.months, Math.floor(Math.random() * 28) + 1);
    transactions.push({
      id: transactionId++,
      projectName: project.name,
      clientName: project.client,
      amount: project.amount,
      date: date.toISOString().split('T')[0],
      status: idx < 2 ? "pending" : "paid",
      freelancerEmail: "robertogarcia@gmail.com"
    });
  });

  // Angela Cruz - 2 projects
  const angelaProjects = [
    { name: "Azure Migration", client: "Cloud Corp", amount: 280000, months: 1 },
    { name: "Container Orchestration", client: "Docker Inc", amount: 195000, months: 2 },
  ];

  angelaProjects.forEach((project, idx) => {
    const date = new Date(2026, 4 - project.months, Math.floor(Math.random() * 28) + 1);
    transactions.push({
      id: transactionId++,
      projectName: project.name,
      clientName: project.client,
      amount: project.amount,
      date: date.toISOString().split('T')[0],
      status: idx < 1 ? "pending" : "paid",
      freelancerEmail: "angelacruz@gmail.com"
    });
  });

  // Patricia Gomez - 3 projects
  const patriciaProjects = [
    { name: "Penetration Testing", client: "Finance Corp", amount: 280000, months: 1 },
    { name: "Security Audit", client: "Bank Systems", amount: 320000, months: 2 },
    { name: "Compliance Assessment", client: "Regulatory Inc", amount: 250000, months: 1 },
  ];

  patriciaProjects.forEach((project, idx) => {
    const date = new Date(2026, 4 - project.months, Math.floor(Math.random() * 28) + 1);
    transactions.push({
      id: transactionId++,
      projectName: project.name,
      clientName: project.client,
      amount: project.amount,
      date: date.toISOString().split('T')[0],
      status: idx < 1 ? "pending" : "paid",
      freelancerEmail: "patriciagomez@gmail.com"
    });
  });

  // Rafael Torres - 2 projects
  const rafaelProjects = [
    { name: "SIEM Implementation", client: "Security Systems", amount: 240000, months: 1 },
    { name: "Threat Detection", client: "Cyber Defense", amount: 210000, months: 2 },
  ];

  rafaelProjects.forEach((project, idx) => {
    const date = new Date(2026, 4 - project.months, Math.floor(Math.random() * 28) + 1);
    transactions.push({
      id: transactionId++,
      projectName: project.name,
      clientName: project.client,
      amount: project.amount,
      date: date.toISOString().split('T')[0],
      status: idx < 1 ? "pending" : "paid",
      freelancerEmail: "rafaeltorres@gmail.com"
    });
  });

  // Daniel Ocampo - 2 projects
  const danielProjects = [
    { name: "IT Support Services", client: "Corporate Office", amount: 45000, months: 1 },
    { name: "Network Troubleshooting", client: "Tech Company", amount: 38000, months: 1 },
  ];

  danielProjects.forEach((project, idx) => {
    const date = new Date(2026, 4 - project.months, Math.floor(Math.random() * 28) + 1);
    transactions.push({
      id: transactionId++,
      projectName: project.name,
      clientName: project.client,
      amount: project.amount,
      date: date.toISOString().split('T')[0],
      status: idx < 1 ? "pending" : "paid",
      freelancerEmail: "danielocampo@gmail.com"
    });
  });

  // Kristina Valdez - 2 projects
  const kristinaProjects = [
    { name: "Helpdesk Management", client: "IT Services Inc", amount: 65000, months: 1 },
    { name: "Ticketing System Setup", client: "Support Center", amount: 58000, months: 2 },
  ];

  kristinaProjects.forEach((project, idx) => {
    const date = new Date(2026, 4 - project.months, Math.floor(Math.random() * 28) + 1);
    transactions.push({
      id: transactionId++,
      projectName: project.name,
      clientName: project.client,
      amount: project.amount,
      date: date.toISOString().split('T')[0],
      status: idx < 1 ? "pending" : "paid",
      freelancerEmail: "kristinavaldez@gmail.com"
    });
  });

  // Antonio Silva - 3 projects
  const antonioProjects = [
    { name: "Oracle Database Setup", client: "Enterprise Systems", amount: 220000, months: 1 },
    { name: "Performance Tuning", client: "Data Corp", amount: 185000, months: 2 },
    { name: "Database Migration", client: "Legacy Systems", amount: 240000, months: 1 },
  ];

  antonioProjects.forEach((project, idx) => {
    const date = new Date(2026, 4 - project.months, Math.floor(Math.random() * 28) + 1);
    transactions.push({
      id: transactionId++,
      projectName: project.name,
      clientName: project.client,
      amount: project.amount,
      date: date.toISOString().split('T')[0],
      status: idx < 1 ? "pending" : "paid",
      freelancerEmail: "antoniosilva@gmail.com"
    });
  });

  // Melissa Santos - 2 projects
  const melissaProjects = [
    { name: "ETL Pipeline Development", client: "Analytics Co", amount: 180000, months: 1 },
    { name: "Data Warehouse Setup", client: "Business Intelligence", amount: 210000, months: 2 },
  ];

  melissaProjects.forEach((project, idx) => {
    const date = new Date(2026, 4 - project.months, Math.floor(Math.random() * 28) + 1);
    transactions.push({
      id: transactionId++,
      projectName: project.name,
      clientName: project.client,
      amount: project.amount,
      date: date.toISOString().split('T')[0],
      status: idx < 1 ? "pending" : "paid",
      freelancerEmail: "melissasantos@gmail.com"
    });
  });

  return transactions;
};

const initialTransactions: Transaction[] = generateTransactionHistory();

export function TransactionProvider({ children }: { children: ReactNode }) {
  // Start with initial transactions (from generateTransactionHistory)
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load transactions from Supabase backend ONLY - NO localStorage
  useEffect(() => {
    const loadTransactions = async () => {
      console.log('[TransactionContext] Loading transactions from Supabase...');

      try {
        const backendTransactions = await transactionApi.getAll();

        console.log('[TransactionContext] Received transactions:', backendTransactions?.length || 0);

        if (backendTransactions && Array.isArray(backendTransactions)) {
          // Merge backend transactions with initial seed data
          const backendIds = new Set(backendTransactions.map((t: Transaction) => t.id));
          const initialNotInBackend = initialTransactions.filter(t => !backendIds.has(t.id));

          const allTransactions = [...initialNotInBackend, ...backendTransactions];

          console.log('[TransactionContext] ✓ Total transactions loaded:', allTransactions.length);
          setTransactions(allTransactions);
        }
      } catch (error) {
        console.error('[TransactionContext] ✗ ERROR loading transactions from Supabase:', error);
        setError(error instanceof Error ? error.message : 'Failed to load transactions');
        // Keep initial transactions as fallback
      }
    };

    loadTransactions();
  }, []);

  // Load withdrawals from Supabase backend ONLY - NO localStorage
  useEffect(() => {
    const loadWithdrawals = async () => {
      console.log('[TransactionContext] Loading withdrawals from Supabase...');

      try {
        const backendWithdrawals = await withdrawalApi.getAll();

        console.log('[TransactionContext] Received withdrawals:', backendWithdrawals?.length || 0);

        if (backendWithdrawals && Array.isArray(backendWithdrawals)) {
          console.log('[TransactionContext] ✓ Withdrawals loaded:', backendWithdrawals.length);
          setWithdrawals(backendWithdrawals);
        }
      } catch (error) {
        console.error('[TransactionContext] ✗ ERROR loading withdrawals from Supabase:', error);
        // Empty array as fallback for withdrawals
      } finally {
        setIsLoading(false);
      }
    };

    loadWithdrawals();
  }, []);

  // Add real-time polling to keep transactions up-to-date (every 5 seconds)
  useEffect(() => {
    const refreshInterval = setInterval(async () => {
      try {
        const updatedTransactions = await transactionApi.getAll();

        if (Array.isArray(updatedTransactions)) {
          // Only update if data changed to avoid unnecessary re-renders
          if (JSON.stringify(updatedTransactions) !== JSON.stringify(transactions.filter(t => !initialTransactions.some(it => it.id === t.id)))) {
            const backendIds = new Set(updatedTransactions.map((t: Transaction) => t.id));
            const initialNotInBackend = initialTransactions.filter(t => !backendIds.has(t.id));
            console.log('[TransactionContext] 🔄 Transactions auto-refreshed - changes detected');
            setTransactions([...initialNotInBackend, ...updatedTransactions]);
          }
        }
      } catch (error) {
        // Silently fail - don't show error for background polling
        console.error('[TransactionContext] Auto-refresh error:', error);
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(refreshInterval);
  }, [transactions]);

  const addTransaction = async (transaction: Omit<Transaction, "id">) => {
    console.log('[TransactionContext] Creating transaction in Supabase:', transaction);

    try {
      // Save to Supabase backend ONLY - NO localStorage fallback
      const response = await transactionApi.create(transaction);
      console.log('[TransactionContext] ✓ Transaction created in Supabase:', response);

      // Refresh ALL transactions from backend to ensure consistency
      const updatedTransactions = await transactionApi.getAll();

      if (Array.isArray(updatedTransactions)) {
        // Merge with initial seed data
        const backendIds = new Set(updatedTransactions.map((t: Transaction) => t.id));
        const initialNotInBackend = initialTransactions.filter(t => !backendIds.has(t.id));

        console.log('[TransactionContext] ✓ Transactions refreshed from Supabase:', updatedTransactions.length);
        setTransactions([...initialNotInBackend, ...updatedTransactions]);
      }
    } catch (error) {
      console.error('[TransactionContext] ✗ ERROR creating transaction in Supabase:', error);
      alert(`Failed to save transaction:\n${error instanceof Error ? error.message : 'Unknown error'}\n\nTransaction was not saved. Please check your internet connection.`);
      throw error; // Propagate error instead of silent fallback
    }
  };

  const addWithdrawal = async (withdrawal: Omit<Withdrawal, "id">) => {
    console.log('[TransactionContext] Creating withdrawal in Supabase:', withdrawal);

    try {
      // Save to Supabase backend ONLY - NO localStorage fallback
      const response = await withdrawalApi.create(withdrawal);
      console.log('[TransactionContext] ✓ Withdrawal created in Supabase:', response);

      // Refresh ALL withdrawals from backend to ensure consistency
      const updatedWithdrawals = await withdrawalApi.getAll();

      if (Array.isArray(updatedWithdrawals)) {
        console.log('[TransactionContext] ✓ Withdrawals refreshed from Supabase:', updatedWithdrawals.length);
        setWithdrawals(updatedWithdrawals);
      }
    } catch (error) {
      console.error('[TransactionContext] ✗ ERROR creating withdrawal in Supabase:', error);
      alert(`Failed to submit withdrawal request:\n${error instanceof Error ? error.message : 'Unknown error'}\n\nRequest was not saved. Please check your internet connection.`);
      throw error; // Propagate error instead of silent fallback
    }
  };

  const getFreelancerTransactions = (freelancerEmail: string): Transaction[] => {
    return transactions.filter(
      (t) => t.freelancerEmail.toLowerCase() === freelancerEmail.toLowerCase()
    );
  };

  const getFreelancerWithdrawals = (freelancerEmail: string): Withdrawal[] => {
    return withdrawals.filter(
      (w) => w.freelancerEmail.toLowerCase() === freelancerEmail.toLowerCase()
    );
  };

  const getTotalEarnings = (freelancerEmail: string): number => {
    const freelancerTransactions = getFreelancerTransactions(freelancerEmail);
    const completedTransactions = freelancerTransactions.filter((t) => t.status === "completed" || t.status === "paid");
    const total = completedTransactions.reduce((sum, t) => sum + t.amount, 0);

    console.log(`[TransactionContext] 💰 getTotalEarnings for ${freelancerEmail}:`);
    console.log(`  All transactions: ${freelancerTransactions.length}`);
    console.log(`  Completed/Paid transactions: ${completedTransactions.length}`);
    completedTransactions.forEach(t => {
      console.log(`    - ${t.projectName || 'Transaction'}: ₱${t.amount.toLocaleString()} (${t.status})`);
    });
    console.log(`  Total: ₱${total.toLocaleString()}`);

    return total;
  };

  const getMonthlyEarnings = (freelancerEmail: string): number => {
    const now = new Date();
    const freelancerTransactions = getFreelancerTransactions(freelancerEmail);
    const monthlyTransactions = freelancerTransactions.filter((t) => {
      const transactionDate = new Date(t.date);
      return (
        (t.status === "completed" || t.status === "paid") &&
        transactionDate.getMonth() === now.getMonth() &&
        transactionDate.getFullYear() === now.getFullYear()
      );
    });
    const total = monthlyTransactions.reduce((sum, t) => sum + t.amount, 0);

    console.log(`[TransactionContext] 📅 getMonthlyEarnings for ${freelancerEmail}:`);
    console.log(`  This month transactions: ${monthlyTransactions.length}`);
    console.log(`  Total: ₱${total.toLocaleString()}`);

    return total;
  };

  const getPendingPayments = (freelancerEmail: string): number => {
    return getFreelancerTransactions(freelancerEmail)
      .filter((t) => t.status === "pending")
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const getTotalWithdrawn = (freelancerEmail: string): number => {
    return getFreelancerWithdrawals(freelancerEmail)
      .filter((w) => w.status === "completed")
      .reduce((sum, w) => sum + w.amount, 0);
  };

  const getAvailableBalance = (freelancerEmail: string): number => {
    const totalPaid = getTotalEarnings(freelancerEmail);
    const totalWithdrawn = getTotalWithdrawn(freelancerEmail);
    const pendingWithdrawals = getFreelancerWithdrawals(freelancerEmail)
      .filter((w) => w.status === "pending" || w.status === "processing")
      .reduce((sum, w) => sum + w.amount, 0);
    return totalPaid - totalWithdrawn - pendingWithdrawals;
  };

  const refreshTransactions = async () => {
    console.log('[TransactionContext] 🔄 Manual refresh triggered');
    try {
      const backendTransactions = await transactionApi.getAll();

      if (Array.isArray(backendTransactions)) {
        const backendIds = new Set(backendTransactions.map((t: Transaction) => t.id));
        const initialNotInBackend = initialTransactions.filter(t => !backendIds.has(t.id));
        const allTransactions = [...initialNotInBackend, ...backendTransactions];

        console.log('[TransactionContext] ✅ Refreshed transactions:', allTransactions.length);
        setTransactions(allTransactions);
      }
    } catch (error) {
      console.error('[TransactionContext] ❌ Refresh failed:', error);
      throw error;
    }
  };

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        withdrawals,
        addTransaction,
        addWithdrawal,
        getFreelancerTransactions,
        getFreelancerWithdrawals,
        getTotalEarnings,
        getMonthlyEarnings,
        getPendingPayments,
        getTotalWithdrawn,
        getAvailableBalance,
        refreshTransactions,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionContext);
  if (context === undefined) {
    // Return safe default values without warning
    return {
      transactions: [],
      withdrawals: [],
      addTransaction: async () => {},
      addWithdrawal: async () => {},
      getFreelancerTransactions: () => [],
      getFreelancerWithdrawals: () => [],
      getTotalEarnings: () => 0,
      getMonthlyEarnings: () => 0,
      getPendingPayments: () => 0,
      getTotalWithdrawn: () => 0,
      getAvailableBalance: () => 0,
      refreshTransactions: async () => {},
    };
  }
  return context;
}