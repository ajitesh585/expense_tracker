"use client";

import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Search, 
  Download, 
  AlertTriangle, 
  DollarSign, 
  TrendingUp, 
  Coffee, 
  Film, 
  BookOpen, 
  Car, 
  Home, 
  Grid, 
  Filter, 
  X,
  RefreshCw,
  PieChart as ChartIcon
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from "recharts";
import { Expense } from "@/types/expense";

// Predefined categories with color badges and icons
const CATEGORIES = [
  { value: "food", label: "Food", icon: Coffee, color: "var(--accent-amber)" },
  { value: "entertainment", label: "Entertainment", icon: Film, color: "var(--accent-purple)" },
  { value: "academics", label: "Academics", icon: BookOpen, color: "var(--accent-blue)" },
  { value: "transport", label: "Transport", icon: Car, color: "var(--accent-emerald)" },
  { value: "rent", label: "Rent", icon: Home, color: "var(--accent-rose)" },
  { value: "miscellaneous", label: "Miscellaneous", icon: Grid, color: "var(--text-secondary)" },
];

const INITIAL_MOCK_DATA: Expense[] = [
  { id: "1", title: "Semester Reference Books", category: "academics", amount: 1200, date: "2026-08-15" },
  { id: "2", title: "Pizza Night with Friends", category: "food", amount: 850, date: "2026-08-18" },
  { id: "3", title: "Monthly Room Rent", category: "rent", amount: 2000, date: "2026-08-01" },
  { id: "4", title: "Bus Pass Renewal", category: "transport", amount: 450, date: "2026-08-20" },
  { id: "5", title: "Movie Ticket & Snacks", category: "entertainment", amount: 350, date: "2026-08-22" },
  { id: "6", title: "Lab Record Notebooks", category: "academics", amount: 250, date: "2026-08-24" },
];

export default function Dashboard() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgetLimit, setBudgetLimit] = useState<number>(5000);
  
  // Modals & Forms
  const [showFormModal, setShowFormModal] = useState<boolean>(false);
  const [formTitle, setFormTitle] = useState<string>("");
  const [formCategory, setFormCategory] = useState<string>("food");
  const [formAmount, setFormAmount] = useState<string>("");
  const [formDate, setFormDate] = useState<string>("");
  const [editingId, setEditingId] = useState<string | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeFilterCategory, setActiveFilterCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date" | "amount">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Load from local storage
  useEffect(() => {
    const savedExpenses = localStorage.getItem("student_expenses");
    const savedBudget = localStorage.getItem("student_budget");

    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses));
    } else {
      setExpenses(INITIAL_MOCK_DATA);
      localStorage.setItem("student_expenses", JSON.stringify(INITIAL_MOCK_DATA));
    }

    if (savedBudget) {
      setBudgetLimit(Number(savedBudget));
    }
  }, []);

  // Save changes to local storage
  const saveExpensesToStorage = (updatedExpenses: Expense[]) => {
    setExpenses(updatedExpenses);
    localStorage.setItem("student_expenses", JSON.stringify(updatedExpenses));
  };

  const handleSaveBudget = (limit: number) => {
    setBudgetLimit(limit);
    localStorage.setItem("student_budget", limit.toString());
  };

  // Add or Edit Handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formAmount || !formDate) return;

    const amountNum = parseFloat(formAmount);
    if (isNaN(amountNum) || amountNum <= 0) return;

    if (editingId) {
      // Modify
      const updated = expenses.map((exp) =>
        exp.id === editingId
          ? { ...exp, title: formTitle, category: formCategory, amount: amountNum, date: formDate }
          : exp
      );
      saveExpensesToStorage(updated);
    } else {
      // Create
      const newExpense: Expense = {
        id: Date.now().toString(),
        title: formTitle,
        category: formCategory,
        amount: amountNum,
        date: formDate,
      };
      saveExpensesToStorage([newExpense, ...expenses]);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormTitle("");
    setFormCategory("food");
    setFormAmount("");
    setFormDate("");
    setEditingId(null);
    setShowFormModal(false);
  };

  const handleEditClick = (expense: Expense) => {
    setEditingId(expense.id);
    setFormTitle(expense.title);
    setFormCategory(expense.category);
    setFormAmount(expense.amount.toString());
    setFormDate(expense.date);
    setShowFormModal(true);
  };

  const handleDeleteExpense = (id: string) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      const filtered = expenses.filter((exp) => exp.id !== id);
      saveExpensesToStorage(filtered);
    }
  };

  const handleDeleteAll = () => {
    if (window.confirm("CRITICAL WARNING: Are you sure you want to delete ALL expenses? This cannot be undone.")) {
      saveExpensesToStorage([]);
    }
  };

  const resetToMockData = () => {
    if (window.confirm("Reset expense tracker to default mock data?")) {
      saveExpensesToStorage(INITIAL_MOCK_DATA);
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ["ID", "Title", "Category", "Amount", "Date"];
    const csvRows = [
      headers.join(","),
      ...expenses.map((exp) => 
        `"${exp.id}","${exp.title.replace(/"/g, '""')}","${exp.category}","${exp.amount}","${exp.date}"`
      )
    ];

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `expenses_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Aggregated calculations
  const totalSpending = expenses.reduce((sum, item) => sum + item.amount, 0);
  const budgetExceeded = totalSpending > budgetLimit;
  const budgetPercentage = Math.min((totalSpending / budgetLimit) * 100, 100);

  // Filtered and Sorted list
  const processedExpenses = expenses
    .filter((exp) => {
      const matchesCategory = activeFilterCategory === "all" || exp.category === activeFilterCategory;
      const matchesSearch = exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            exp.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === "amount") {
        comparison = a.amount - b.amount;
      } else {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

  // Recharts: Bar chart data (Grouped by Category)
  const categoryChartData = CATEGORIES.map((cat) => {
    const total = expenses
      .filter((exp) => exp.category === cat.value)
      .reduce((sum, item) => sum + item.amount, 0);
    return {
      name: cat.label,
      Amount: total,
    };
  }).filter((data) => data.Amount > 0);

  // Recharts: Line chart data (Trends by Date)
  const trendData = (() => {
    const dateMap: { [key: string]: { [category: string]: number } } = {};
    const dates: string[] = [];

    expenses.forEach((exp) => {
      if (!dateMap[exp.date]) {
        dateMap[exp.date] = {};
        dates.push(exp.date);
      }
      dateMap[exp.date][exp.category] = (dateMap[exp.date][exp.category] || 0) + exp.amount;
    });

    // Sort dates chronologically
    dates.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    // Generate coordinates
    return dates.map((date) => {
      const dataPoint: any = { date };
      CATEGORIES.forEach((cat) => {
        dataPoint[cat.label] = dateMap[date][cat.value] || 0;
      });
      return dataPoint;
    });
  })();

  return (
    <div style={{ padding: "2rem", maxWidth: "1400px", margin: "0 auto", width: "100%" }}>
      {/* Top Header */}
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2.5rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h1 className="gradient-text" style={{ fontSize: "2.5rem", fontWeight: "800", letterSpacing: "-0.03em" }}>
            Student Expense Tracker
          </h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "0.25rem" }}>
            Track, analyze and control your semester budgets interactively.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button className="btn-secondary" onClick={resetToMockData} style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <RefreshCw size={16} /> Reset Demo Data
          </button>
          <button className="btn-secondary" onClick={handleExportCSV} style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <Download size={16} /> Export CSV
          </button>
          <button className="btn-primary" onClick={() => { setFormDate(new Date().toISOString().split("T")[0]); setShowFormModal(true); }} style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <Plus size={20} /> Add Expense
          </button>
        </div>
      </header>

      {/* Main KPI Stats Grid */}
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem", marginBottom: "2.5rem" }}>
        
        {/* Card 1: Total Spending */}
        <div className={`glass-panel glass-card-interactive`} style={{ padding: "1.5rem", position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "var(--text-secondary)", fontWeight: "500", fontSize: "0.9rem" }}>Total Spending</span>
            <div style={{ background: "rgba(59, 130, 246, 0.1)", borderRadius: "8px", padding: "6px", color: "var(--accent-blue)" }}>
              <DollarSign size={20} />
            </div>
          </div>
          <div style={{ marginTop: "1rem" }}>
            <h2 style={{ fontSize: "2.2rem", fontWeight: "700", color: budgetExceeded ? "var(--accent-rose)" : "var(--text-primary)" }}>
              ₹{totalSpending.toLocaleString()}
            </h2>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
              Aggregate of {expenses.length} transaction entries
            </p>
          </div>
          {budgetExceeded && (
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "4px", background: "var(--accent-rose)", boxShadow: "var(--glow-rose)" }} />
          )}
        </div>

        {/* Card 2: Budget Tracker & Limit Settings */}
        <div className="glass-panel" style={{ padding: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <span style={{ color: "var(--text-secondary)", fontWeight: "500", fontSize: "0.9rem" }}>Monthly Budget Limit</span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>₹</span>
              <input 
                type="number"
                value={budgetLimit}
                onChange={(e) => handleSaveBudget(Math.max(0, parseInt(e.target.value) || 0))}
                style={{ width: "80px", background: "rgba(0,0,0,0.2)", border: "1px solid var(--panel-border)", color: "#fff", borderRadius: "4px", padding: "2px 6px", textAlign: "right" }}
              />
            </div>
          </div>
          <div style={{ marginTop: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", fontSize: "0.85rem" }}>
              <span style={{ color: budgetExceeded ? "var(--accent-rose)" : "var(--accent-emerald)" }}>
                {budgetExceeded ? "Over Budget!" : "Safe Range"}
              </span>
              <span style={{ color: "var(--text-secondary)" }}>{budgetPercentage.toFixed(0)}% Used</span>
            </div>
            {/* Progress Bar */}
            <div style={{ height: "8px", background: "rgba(255,255,255,0.05)", borderRadius: "4px", overflow: "hidden" }}>
              <div 
                style={{ 
                  height: "100%", 
                  width: `${budgetPercentage}%`, 
                  background: budgetExceeded ? "linear-gradient(90deg, var(--accent-rose) 0%, #ff6b6b 100%)" : "linear-gradient(90deg, var(--accent-blue) 0%, var(--accent-emerald) 100%)",
                  boxShadow: budgetExceeded ? "var(--glow-rose)" : "none",
                  transition: "width 0.4s ease"
                }} 
              />
            </div>
            {budgetExceeded && (
              <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--accent-rose)", fontSize: "0.8rem", marginTop: "8px", fontWeight: "500" }}>
                <AlertTriangle size={14} /> Exceeded monthly limit of ₹{budgetLimit}!
              </div>
            )}
          </div>
        </div>

        {/* Card 3: Top Spend Category */}
        <div className="glass-panel glass-card-interactive" style={{ padding: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "var(--text-secondary)", fontWeight: "500", fontSize: "0.9rem" }}>Highest Spent Category</span>
            <div style={{ background: "rgba(139, 92, 246, 0.1)", borderRadius: "8px", padding: "6px", color: "var(--accent-purple)" }}>
              <TrendingUp size={20} />
            </div>
          </div>
          <div style={{ marginTop: "1.2rem" }}>
            {expenses.length > 0 ? (() => {
              const categoryTotals = expenses.reduce((acc: any, exp) => {
                acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
                return acc;
              }, {});
              let topCat = "None";
              let maxAmt = 0;
              Object.keys(categoryTotals).forEach((cat) => {
                if (categoryTotals[cat] > maxAmt) {
                  maxAmt = categoryTotals[cat];
                  topCat = cat;
                }
              });

              return (
                <>
                  <h3 style={{ textTransform: "capitalize", fontSize: "1.6rem", fontWeight: "700" }}>
                    {topCat}
                  </h3>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "4px" }}>
                    Totaling ₹{maxAmt.toLocaleString()} ({((maxAmt / (totalSpending || 1)) * 100).toFixed(0)}% of expenses)
                  </p>
                </>
              );
            })() : (
              <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>No transactions logged.</p>
            )}
          </div>
        </div>
      </section>

      {/* Visual Analytics Charts Section */}
      {expenses.length > 0 && (
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(500px, 1fr))", gap: "1.5rem", marginBottom: "2.5rem" }}>
          {/* Chart 1: Bar Chart */}
          <div className="glass-panel" style={{ padding: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "1rem" }}>
              <ChartIcon size={18} style={{ color: "var(--accent-blue)" }} />
              <h3 style={{ fontSize: "1.1rem", fontWeight: "600" }}>Total Expenses by Category</h3>
            </div>
            <div style={{ width: "100%", height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
                  <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "rgba(17, 24, 39, 0.95)", border: "1px solid var(--panel-border)", borderRadius: "8px" }}
                    itemStyle={{ color: "var(--text-primary)" }}
                    labelStyle={{ color: "var(--text-secondary)" }}
                  />
                  <Bar dataKey="Amount" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent-blue)" />
                      <stop offset="100%" stopColor="var(--accent-purple)" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Trends Line Chart */}
          <div className="glass-panel" style={{ padding: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "1rem" }}>
              <TrendingUp size={18} style={{ color: "var(--accent-emerald)" }} />
              <h3 style={{ fontSize: "1.1rem", fontWeight: "600" }}>Daily Expense Trends by Category</h3>
            </div>
            <div style={{ width: "100%", height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
                  <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "rgba(17, 24, 39, 0.95)", border: "1px solid var(--panel-border)", borderRadius: "8px" }}
                    itemStyle={{ color: "var(--text-primary)" }}
                    labelStyle={{ color: "var(--text-secondary)" }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px", marginTop: "10px" }} />
                  {CATEGORIES.map((cat, idx) => {
                    const totalHasData = expenses.some(e => e.category === cat.value);
                    if (!totalHasData) return null;
                    return (
                      <Line 
                        key={cat.value}
                        type="monotone"
                        dataKey={cat.label}
                        stroke={cat.color}
                        strokeWidth={2}
                        activeDot={{ r: 6 }}
                        dot={{ r: 3 }}
                      />
                    );
                  })}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      )}

      {/* Main Expense Table & Management Section */}
      <section className="glass-panel" style={{ padding: "1.5rem" }}>
        
        {/* Filters, Controls and Sorting Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
          
          {/* Search box */}
          <div style={{ position: "relative", minWidth: "260px", flex: 1 }}>
            <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)" }} />
            <input 
              type="text" 
              placeholder="Search expenses by title..."
              className="custom-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: "100%", paddingLeft: "38px" }}
            />
          </div>

          {/* Filtering buttons */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginRight: "4px", display: "inline-flex", alignItems: "center", gap: "4px" }}>
              <Filter size={14} /> Filter:
            </span>
            <button 
              className={activeFilterCategory === "all" ? "btn-primary" : "btn-secondary"} 
              onClick={() => setActiveFilterCategory("all")}
              style={{ padding: "6px 12px", fontSize: "0.85rem" }}
            >
              All
            </button>
            {CATEGORIES.map((cat) => (
              <button 
                key={cat.value}
                className={activeFilterCategory === cat.value ? "btn-primary" : "btn-secondary"}
                onClick={() => setActiveFilterCategory(cat.value)}
                style={{ padding: "6px 12px", fontSize: "0.85rem", display: "inline-flex", alignItems: "center", gap: "4px" }}
              >
                {React.createElement(cat.icon, { size: 12 })}
                {cat.label}
              </button>
            ))}
          </div>

          {/* Sorting controls */}
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <select 
              className="custom-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "date" | "amount")}
              style={{ fontSize: "0.85rem", padding: "6px 12px" }}
            >
              <option value="date">Sort by Date</option>
              <option value="amount">Sort by Amount</option>
            </select>
            <button 
              className="btn-secondary"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              style={{ padding: "6px 12px", fontSize: "0.85rem" }}
            >
              {sortOrder === "asc" ? "▲ Asc" : "▼ Desc"}
            </button>
          </div>

        </div>

        {/* Expenses List Table */}
        <div style={{ overflowX: "auto" }}>
          {processedExpenses.length > 0 ? (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {processedExpenses.map((exp) => {
                  const catMeta = CATEGORIES.find((c) => c.value === exp.category) || CATEGORIES[5];
                  const BadgeIcon = catMeta.icon;

                  return (
                    <tr key={exp.id}>
                      <td style={{ fontWeight: "500", color: "#fff" }}>{exp.title}</td>
                      <td>
                        <span className={`badge badge-${exp.category === "miscellaneous" ? "misc" : exp.category}`}>
                          <BadgeIcon size={12} />
                          {catMeta.label}
                        </span>
                      </td>
                      <td style={{ fontWeight: "600", color: "var(--accent-blue)" }}>
                        ₹{exp.amount.toLocaleString()}
                      </td>
                      <td style={{ color: "var(--text-secondary)" }}>{exp.date}</td>
                      <td style={{ textAlign: "right" }}>
                        <div style={{ display: "inline-flex", gap: "8px" }}>
                          <button 
                            onClick={() => handleEditClick(exp)}
                            style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", transition: "color 0.2s" }}
                            title="Edit"
                            onMouseOver={(e) => (e.currentTarget.style.color = "var(--accent-blue)")}
                            onMouseOut={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
                          >
                            <Edit3 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDeleteExpense(exp.id)}
                            style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", transition: "color 0.2s" }}
                            title="Delete"
                            onMouseOver={(e) => (e.currentTarget.style.color = "var(--accent-rose)")}
                            onMouseOut={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--text-secondary)" }}>
              <p style={{ fontSize: "1.1rem" }}>No expenses match your search or filter parameters.</p>
              <p style={{ fontSize: "0.85rem", marginTop: "4px" }}>Try adjusting filters or add a new expense entry.</p>
            </div>
          )}
        </div>

        {/* Bulk action footer */}
        {expenses.length > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--panel-border)", marginTop: "1rem", paddingTop: "1rem" }}>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              Showing {processedExpenses.length} of {expenses.length} records
            </span>
            <button className="btn-danger" onClick={handleDeleteAll} style={{ fontSize: "0.85rem", padding: "6px 12px", display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <Trash2 size={14} /> Delete All Entries
            </button>
          </div>
        )}
      </section>

      {/* Floating Add/Edit Modal Form Overlay */}
      {showFormModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0, 0, 0, 0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(4px)" }}>
          <div className="glass-panel" style={{ width: "95%", maxWidth: "500px", padding: "2rem", position: "relative" }}>
            
            {/* Close button */}
            <button 
              onClick={resetForm}
              style={{ position: "absolute", right: "20px", top: "20px", background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer" }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: "1.3rem", fontWeight: "700", marginBottom: "1.5rem", color: "#fff" }}>
              {editingId ? "Modify Expense" : "Add New Expense"}
            </h3>

            <form onSubmit={handleFormSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "0.85rem", color: "var(--text-secondary)", fontWeight: "500" }}>Expense Name</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Textbook, Groceries, Metro pass"
                  className="custom-input"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "0.85rem", color: "var(--text-secondary)", fontWeight: "500" }}>Category</label>
                <select 
                  className="custom-select"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "0.85rem", color: "var(--text-secondary)", fontWeight: "500" }}>Amount (₹)</label>
                <input 
                  type="number"
                  step="0.01"
                  required
                  min="0.01"
                  placeholder="0.00"
                  className="custom-input"
                  value={formAmount}
                  onChange={(e) => setFormAmount(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "0.85rem", color: "var(--text-secondary)", fontWeight: "500" }}>Date</label>
                <input 
                  type="date"
                  required
                  className="custom-input"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "1rem" }}>
                <button type="button" className="btn-secondary" onClick={resetForm}>Cancel</button>
                <button type="submit" className="btn-primary">
                  {editingId ? "Save Changes" : "Add Entry"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
