import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  bookingId: number;
  clientEmail: string;
  clientName: string;
  freelancerEmail: string;
  freelancerName: string;
  projectTitle: string;
  description: string;
  amount: number;
  platformFee: number;
  totalAmount: number;
  status: "pending" | "paid" | "cancelled";
  issuedDate: string;
  dueDate: string;
  paidDate?: string;
  paymentMethod?: string;
}

interface InvoiceContextType {
  invoices: Invoice[];
  createInvoice: (invoiceData: Omit<Invoice, "id" | "invoiceNumber" | "issuedDate">) => Invoice;
  getInvoicesByClient: (clientEmail: string) => Invoice[];
  getInvoicesByFreelancer: (freelancerEmail: string) => Invoice[];
  updateInvoiceStatus: (id: string, status: "pending" | "paid" | "cancelled", paymentMethod?: string) => void;
}

const InvoiceContext = createContext<InvoiceContextType | undefined>(undefined);

export function InvoiceProvider({ children }: { children: ReactNode }) {
  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem("quickfix_invoices");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem("quickfix_invoices", JSON.stringify(invoices));
  }, [invoices]);

  const generateInvoiceNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `INV-${year}${month}-${random}`;
  };

  const createInvoice = (invoiceData: Omit<Invoice, "id" | "invoiceNumber" | "issuedDate">) => {
    const newInvoice: Invoice = {
      ...invoiceData,
      id: `inv-${Date.now()}`,
      invoiceNumber: generateInvoiceNumber(),
      issuedDate: new Date().toISOString(),
    };

    setInvoices((prev) => [...prev, newInvoice]);
    return newInvoice;
  };

  const getInvoicesByClient = (clientEmail: string) => {
    return invoices.filter((inv) => inv.clientEmail === clientEmail);
  };

  const getInvoicesByFreelancer = (freelancerEmail: string) => {
    return invoices.filter((inv) => inv.freelancerEmail === freelancerEmail);
  };

  const updateInvoiceStatus = (id: string, status: "pending" | "paid" | "cancelled", paymentMethod?: string) => {
    setInvoices((prev) =>
      prev.map((invoice) => {
        if (invoice.id === id) {
          const updates: Partial<Invoice> = { status };
          if (status === "paid") {
            updates.paidDate = new Date().toISOString();
            if (paymentMethod) {
              updates.paymentMethod = paymentMethod;
            }
          }
          return { ...invoice, ...updates };
        }
        return invoice;
      })
    );
  };

  return (
    <InvoiceContext.Provider value={{ invoices, createInvoice, getInvoicesByClient, getInvoicesByFreelancer, updateInvoiceStatus }}>
      {children}
    </InvoiceContext.Provider>
  );
}

export function useInvoice() {
  const context = useContext(InvoiceContext);
  if (context === undefined) {
    throw new Error("useInvoice must be used within an InvoiceProvider");
  }
  return context;
}
