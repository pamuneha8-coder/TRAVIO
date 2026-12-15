"use client";

import { useMemo, useState } from "react";
import {
  Users,
  Receipt,
  Camera,
  Plus,
  Trash2,
  Share2,
  Lock,
  Upload,
  Check,
  ImageOff,
  Wallet,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { convertCurrencyAmount, formatMoney } from "@/lib/currency";
import { HOME_CURRENCIES } from "@/data/i18n";

const EXPENSE_CATEGORIES = [
  "Tea",
  "Food",
  "Hotel",
  "Auto",
  "Taxi",
  "Tickets",
  "Shopping",
  "Other",
];

function calculateSettlements(members, groupExpenses) {
  if (!members.length) return [];
  const balances = {};
  members.forEach((m) => {
    balances[m] = 0;
  });

  groupExpenses.forEach((exp) => {
    const amount = Number(exp.amount) || 0;
    if (amount <= 0) return;
    if (balances[exp.paidBy] === undefined) balances[exp.paidBy] = 0;
    balances[exp.paidBy] += amount;

    if (exp.splitMode === "custom" && exp.customSplits) {
      members.forEach((m) => {
        balances[m] -= Number(exp.customSplits[m]) || 0;
      });
    } else {
      const share = amount / members.length;
      members.forEach((m) => {
        balances[m] -= share;
      });
    }
  });

  const debtors = [];
  const creditors = [];
  Object.entries(balances).forEach(([name, net]) => {
    if (net < -0.01) debtors.push({ name, amount: -net });
    else if (net > 0.01) creditors.push({ name, amount: net });
  });

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const settlements = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    settlements.push({
      from: debtors[i].name,
      to: creditors[j].name,
      amount: Math.round(pay * 100) / 100,
    });
    debtors[i].amount -= pay;
    creditors[j].amount -= pay;
    if (debtors[i].amount < 0.01) i += 1;
    if (creditors[j].amount < 0.01) j += 1;
  }

  return settlements;
}

export default function GroupAndExpensesSection() {
  const {
    isFirebaseConfigured,
    isPrivateUnlocked,
    openAuthModal,
    settings,
    ratesInfo,
    trips,
    expenses,
    addExpense,
    deleteExpense,
    groupTrips,
    saveGroupTrip,
    deleteGroupTrip,
    memories,
    addMemory,
    deleteMemory,
    showToast,
  } = useApp();

  const homeCurr = settings.homeCurrency || "USD";
  const rates = ratesInfo.rates;

  const [activeTab, setActiveTab] = useState("group");

  // --- Group Trip Planner State ---
  const [groupTitle, setGroupTitle] = useState("");
  const [groupDest, setGroupDest] = useState("");
  const [groupCurrency, setGroupCurrency] = useState(homeCurr);
  const [membersInput, setMembersInput] = useState("You, Maya, Aarav");
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [groupExpTitle, setGroupExpTitle] = useState("");
  const [groupExpAmount, setGroupExpAmount] = useState("");
  const [groupExpPaidBy, setGroupExpPaidBy] = useState("You");
  const [splitMode, setSplitMode] = useState("equal");
  const [customSplits, setCustomSplits] = useState({});

  const activeGroup = useMemo(() => {
    return groupTrips.find((g) => g.id === selectedGroupId) || groupTrips[0] || null;
  }, [groupTrips, selectedGroupId]);

  const handleCreateGroup = (e) => {
    e.preventDefault();
    const members = membersInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (groupTitle.trim().length < 2 || groupDest.trim().length < 2 || members.length < 2) {
      showToast("Enter a group title, destination, and at least 2 member names.");
      return;
    }

    const newGroup = {
      id: `grp-${Date.now()}`,
      title: groupTitle.trim(),
      destination: groupDest.trim(),
      currency: groupCurrency,
      members,
      expenses: [],
      createdAt: new Date().toISOString(),
    };
    saveGroupTrip(newGroup);
    setSelectedGroupId(newGroup.id);
    setGroupExpPaidBy(members[0]);
    setGroupTitle("");
    setGroupDest("");
    showToast(`Created group trip "${newGroup.title}"`);
  };

  const handleAddGroupExpense = (e) => {
    e.preventDefault();
    if (!activeGroup) return;
    const amt = Number(groupExpAmount);
    if (!groupExpTitle.trim() || Number.isNaN(amt) || amt <= 0) {
      showToast("Enter a valid expense title and amount greater than 0.");
      return;
    }

    if (splitMode === "custom") {
      const sumCustom = activeGroup.members.reduce(
        (acc, m) => acc + (Number(customSplits[m]) || 0),
        0
      );
      if (Math.abs(sumCustom - amt) > 0.5) {
        showToast(
          `Custom split amounts (${sumCustom.toFixed(2)}) must equal total (${amt.toFixed(2)}).`
        );
        return;
      }
    }

    const nextExp = {
      id: `gexp-${Date.now()}`,
      title: groupExpTitle.trim(),
      amount: amt,
      paidBy: groupExpPaidBy || activeGroup.members[0],
      splitMode,
      customSplits: splitMode === "custom" ? customSplits : null,
      createdAt: new Date().toISOString(),
    };

    saveGroupTrip({
      ...activeGroup,
      expenses: [nextExp, ...(activeGroup.expenses || [])],
    });
    setGroupExpTitle("");
    setGroupExpAmount("");
    setCustomSplits({});
    showToast("Group expense added & balances updated");
  };

  const handleCopyGroupInvite = () => {
    if (!activeGroup) return;
    // Sanitized public invite payload — excludes private user IDs or personal emails
    const payload = {
      title: activeGroup.title,
      destination: activeGroup.destination,
      members: activeGroup.members,
      currency: activeGroup.currency,
    };
    const encoded = encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(payload)))));
    const link = `${window.location.origin}/?groupInvite=${encoded}#group-expenses`;
    navigator.clipboard?.writeText(link);
    showToast("Sanitized group invite link copied to clipboard");
  };

  const groupSettlements = useMemo(() => {
    if (!activeGroup) return [];
    return calculateSettlements(activeGroup.members || [], activeGroup.expenses || []);
  }, [activeGroup]);

  // --- Live Expense Tracker State ---
  const [expCategory, setExpCategory] = useState("Food");
  const [expNote, setExpNote] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expCurrency, setExpCurrency] = useState(homeCurr);
  const [expDate, setExpDate] = useState(new Date().toISOString().slice(0, 10));
  const [trackerBudgetCap, setTrackerBudgetCap] = useState(1500);

  const handleLogExpense = (e) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (Number.isNaN(amt) || amt <= 0) {
      showToast("Enter an expense amount greater than 0.");
      return;
    }
    addExpense({
      category: expCategory,
      note: expNote.trim() || expCategory,
      amount: amt,
      currency: expCurrency,
      date: expDate,
    });
    setExpAmount("");
    setExpNote("");
  };

  const expenseStats = useMemo(() => {
    let totalHome = 0;
    const byCat = {};
    const byDay = {};

    expenses.forEach((ex) => {
      const homeVal = convertCurrencyAmount(ex.amount, ex.currency || homeCurr, homeCurr, rates);
      totalHome += homeVal;
      byCat[ex.category] = (byCat[ex.category] || 0) + homeVal;
      byDay[ex.date] = (byDay[ex.date] || 0) + homeVal;
    });

    const catList = Object.entries(byCat)
      .map(([cat, val]) => ({
        cat,
        val,
        pct: totalHome > 0 ? Math.round((val / totalHome) * 100) : 0,
      }))
      .sort((a, b) => b.val - a.val);

    return {
      totalHome,
      remainingHome: (Number(trackerBudgetCap) || 0) - totalHome,
      catList,
      daysCount: Object.keys(byDay).length || 1,
    };
  }, [expenses, homeCurr, rates, trackerBudgetCap]);

  // --- Travel Memories & Diary State (Cloudinary Free Tier / Local URL) ---
  const [memCaption, setMemCaption] = useState("");
  const [memTrip, setMemTrip] = useState("");
  const [memDate, setMemDate] = useState(new Date().toISOString().slice(0, 10));
  const [memNotes, setMemNotes] = useState("");
  const [memPhotoUrl, setMemPhotoUrl] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "";
  const isCloudinaryReady = Boolean(cloudName && uploadPreset);

  const handleCloudinaryUpload = async (file) => {
    if (!file) return;
    if (!isCloudinaryReady) {
      showToast("Cloudinary upload preset not configured; add photo URL or configure .env.local.");
      return;
    }
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data?.secure_url) {
        setMemPhotoUrl(data.secure_url);
        showToast("Photo uploaded via Cloudinary free tier");
      } else {
        showToast("Cloudinary upload failed; check preset settings.");
      }
    } catch {
      showToast("Unable to upload photo right now.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCreateMemory = (e) => {
    e.preventDefault();
    if (memCaption.trim().length < 2) {
      showToast("Please add a caption for your travel memory.");
      return;
    }
    addMemory({
      caption: memCaption.trim(),
      tripTitle: memTrip || trips[0]?.title || "Personal Journey",
      date: memDate,
      notes: memNotes.trim(),
      photoUrl: memPhotoUrl.trim(),
      privateOnly: true,
    });
    setMemCaption("");
    setMemNotes("");
    setMemPhotoUrl("");
  };

  return (
    <section id="group-expenses" className="section section-secondary">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Wallet size={13} />
            Group Trips, Live Expenses &amp; Travel Diary
          </span>
          <h2 className="section-title">Split costs fairly &amp; preserve private memories.</h2>
          <p className="section-subtitle">
            Create shared group trips, track daily spending across currencies, calculate exact
            settlements, and keep private travel diaries stored under your user workspace.
          </p>
        </div>

        {!isPrivateUnlocked && isFirebaseConfigured ? (
          <div className="dashboard-shell">
            <div className="empty-state">
              <Lock size={30} color="var(--color-primary)" />
              <h3>Private Workspace Protected</h3>
              <p>
                Sign in with your TRAVIO account to access your private Group Trips, Live Expense
                Tracker, and Travel Diary stored securely in Cloud Firestore.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openAuthModal("login")}
              >
                Sign In to Unlock Workspace
              </button>
            </div>
          </div>
        ) : (
          <div className="dashboard-shell">
            <div className="dashboard-tabs">
              <div className="tab-group" role="tablist" aria-label="Group, expenses and memories">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "group"}
                  className={`tab-btn ${activeTab === "group" ? "active" : ""}`}
                  onClick={() => setActiveTab("group")}
                >
                  <Users size={15} />
                  Group Trip Planner ({groupTrips.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "expenses"}
                  className={`tab-btn ${activeTab === "expenses" ? "active" : ""}`}
                  onClick={() => setActiveTab("expenses")}
                >
                  <Receipt size={15} />
                  Live Expense Tracker ({expenses.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "memories"}
                  className={`tab-btn ${activeTab === "memories" ? "active" : ""}`}
                  onClick={() => setActiveTab("memories")}
                >
                  <Camera size={15} />
                  Trip Memories &amp; Diary ({memories.length})
                </button>
              </div>
            </div>

            {/* TAB 1: GROUP TRIP PLANNER */}
            {activeTab === "group" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                <form className="info-panel" onSubmit={handleCreateGroup}>
                  <h4 style={{ marginBottom: "14px" }}>Create a New Group Trip</h4>
                  <div className="planner-grid">
                    <div className="form-field">
                      <label htmlFor="grp-title" className="form-label">Group Trip Title</label>
                      <input
                        id="grp-title"
                        type="text"
                        className="form-control"
                        placeholder="e.g., Goa Friends Getaway"
                        value={groupTitle}
                        onChange={(e) => setGroupTitle(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="grp-dest" className="form-label">Destination</label>
                      <input
                        id="grp-dest"
                        type="text"
                        className="form-control"
                        placeholder="e.g., Goa, India"
                        value={groupDest}
                        onChange={(e) => setGroupDest(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="grp-curr" className="form-label">Trip Currency</label>
                      <select
                        id="grp-curr"
                        className="form-control"
                        value={groupCurrency}
                        onChange={(e) => setGroupCurrency(e.target.value)}
                      >
                        {HOME_CURRENCIES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.code} ({c.symbol})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "14px", alignItems: "flex-end" }}>
                    <div className="form-field" style={{ flex: "1 1 300px" }}>
                      <label htmlFor="grp-members" className="form-label">
                        Group Members (comma-separated)
                      </label>
                      <input
                        id="grp-members"
                        type="text"
                        className="form-control"
                        value={membersInput}
                        onChange={(e) => setMembersInput(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary">
                      <Plus size={16} /> Create Group Trip
                    </button>
                  </div>
                </form>

                {activeGroup ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                      <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                        <select
                          aria-label="Select group trip"
                          className="form-control"
                          style={{ width: "auto" }}
                          value={activeGroup.id}
                          onChange={(e) => setSelectedGroupId(e.target.value)}
                        >
                          {groupTrips.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.title} ({g.destination})
                            </option>
                          ))}
                        </select>
                        <button type="button" className="btn btn-sm btn-outline" onClick={handleCopyGroupInvite}>
                          <Share2 size={14} /> Copy Invite Link
                        </button>
                      </div>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        style={{ color: "var(--color-danger)" }}
                        onClick={() => deleteGroupTrip(activeGroup.id)}
                      >
                        <Trash2 size={14} /> Delete Group
                      </button>
                    </div>

                    <form className="trip-card" onSubmit={handleAddGroupExpense}>
                      <h4>Record Group Expense ({activeGroup.currency})</h4>
                      <div className="planner-grid">
                        <div className="form-field">
                          <label htmlFor="gexp-title" className="form-label">Expense Item</label>
                          <input
                            id="gexp-title"
                            type="text"
                            className="form-control"
                            placeholder="Dinner, Taxi, Museum Tickets..."
                            value={groupExpTitle}
                            onChange={(e) => setGroupExpTitle(e.target.value)}
                          />
                        </div>
                        <div className="form-field">
                          <label htmlFor="gexp-amount" className="form-label">Amount ({activeGroup.currency})</label>
                          <input
                            id="gexp-amount"
                            type="number"
                            min={0.01}
                            step="0.01"
                            className="form-control"
                            value={groupExpAmount}
                            onChange={(e) => setGroupExpAmount(e.target.value)}
                          />
                        </div>
                        <div className="form-field">
                          <label htmlFor="gexp-paid" className="form-label">Paid By</label>
                          <select
                            id="gexp-paid"
                            className="form-control"
                            value={groupExpPaidBy}
                            onChange={(e) => setGroupExpPaidBy(e.target.value)}
                          >
                            {activeGroup.members.map((m) => (
                              <option key={m} value={m}>{m}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center", justifyContent: "space-between" }}>
                        <div className="category-pills">
                          <button
                            type="button"
                            className={`category-pill ${splitMode === "equal" ? "active" : ""}`}
                            onClick={() => setSplitMode("equal")}
                          >
                            Split Equally
                          </button>
                          <button
                            type="button"
                            className={`category-pill ${splitMode === "custom" ? "active" : ""}`}
                            onClick={() => setSplitMode("custom")}
                          >
                            Custom Split
                          </button>
                        </div>

                        <button type="submit" className="btn btn-sm btn-primary">
                          Add Split Expense
                        </button>
                      </div>

                      {splitMode === "custom" && (
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "10px" }}>
                          {activeGroup.members.map((m) => (
                            <div key={m} className="form-field">
                              <label className="form-label">{m}&apos;s Share</label>
                              <input
                                type="number"
                                min={0}
                                step="0.01"
                                className="form-control"
                                value={customSplits[m] ?? ""}
                                onChange={(e) =>
                                  setCustomSplits((p) => ({ ...p, [m]: e.target.value }))
                                }
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </form>

                    <div className="detail-meta-grid">
                      <div className="info-panel">
                        <h4>Who Owes Whom (Pending Settlements)</h4>
                        {groupSettlements.length === 0 ? (
                          <p style={{ fontSize: "0.9rem", color: "var(--color-muted)" }}>
                            All balances are settled! Add expenses above to compute splits.
                          </p>
                        ) : (
                          <ul className="info-list">
                            {groupSettlements.map((s, idx) => {
                              const homeEquiv = convertCurrencyAmount(
                                s.amount,
                                activeGroup.currency,
                                homeCurr,
                                rates
                              );
                              return (
                                <li key={`${s.from}-${s.to}-${idx}`}>
                                  <strong>{s.from}</strong> owes <strong>{s.to}</strong>{" "}
                                  <strong>{formatMoney(s.amount, activeGroup.currency, 2)}</strong>
                                  {activeGroup.currency !== homeCurr &&
                                    ` (≈ ${formatMoney(homeEquiv, homeCurr, 2)})`}
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>

                      <div className="info-panel">
                        <h4>Recorded Group Expenses</h4>
                        {(activeGroup.expenses || []).length === 0 ? (
                          <p style={{ fontSize: "0.9rem", color: "var(--color-muted)" }}>
                            No group expenses logged yet.
                          </p>
                        ) : (
                          <ul className="info-list">
                            {activeGroup.expenses.map((ex) => (
                              <li key={ex.id}>
                                <strong>{ex.title}</strong> — {formatMoney(ex.amount, activeGroup.currency, 2)} (Paid by {ex.paidBy}, {ex.splitMode})
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="empty-state">
                    <h3>No group trips created yet</h3>
                    <p>Create a group trip above to invite friends and split shared expenses cleanly.</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: LIVE EXPENSE TRACKER */}
            {activeTab === "expenses" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
                <form className="info-panel" onSubmit={handleLogExpense}>
                  <h4 style={{ marginBottom: "14px" }}>Log Trip Expense</h4>
                  <div className="discovery-filters-grid">
                    <div className="form-field">
                      <label htmlFor="exp-cat" className="form-label">Category</label>
                      <select
                        id="exp-cat"
                        className="form-control"
                        value={expCategory}
                        onChange={(e) => setExpCategory(e.target.value)}
                      >
                        {EXPENSE_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label htmlFor="exp-amount" className="form-label">Amount</label>
                      <input
                        id="exp-amount"
                        type="number"
                        min={0.01}
                        step="0.01"
                        className="form-control"
                        placeholder="0.00"
                        value={expAmount}
                        onChange={(e) => setExpAmount(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="exp-curr" className="form-label">Currency</label>
                      <select
                        id="exp-curr"
                        className="form-control"
                        value={expCurrency}
                        onChange={(e) => setExpCurrency(e.target.value)}
                      >
                        {HOME_CURRENCIES.map((c) => (
                          <option key={c.code} value={c.code}>{c.code}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label htmlFor="exp-date" className="form-label">Date</label>
                      <input
                        id="exp-date"
                        type="date"
                        className="form-control"
                        value={expDate}
                        onChange={(e) => setExpDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "12px", alignItems: "flex-end" }}>
                    <div className="form-field" style={{ flex: "1 1 260px" }}>
                      <label htmlFor="exp-note" className="form-label">Description</label>
                      <input
                        id="exp-note"
                        type="text"
                        className="form-control"
                        placeholder="e.g., Masala chai at Charminar, Metro day pass..."
                        value={expNote}
                        onChange={(e) => setExpNote(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary">
                      <Plus size={16} /> Record Expense
                    </button>
                  </div>
                </form>

                <div className="itinerary-meta-row" style={{ borderRadius: "16px", border: "1px solid var(--color-border)" }}>
                  <div className="meta-stat">
                    <span className="meta-stat-label">Total Spending ({homeCurr})</span>
                    <span className="meta-stat-value">
                      {formatMoney(expenseStats.totalHome, homeCurr, 2)}
                    </span>
                  </div>
                  <div className="meta-stat">
                    <span className="meta-stat-label">Daily Average ({homeCurr})</span>
                    <span className="meta-stat-value">
                      {formatMoney(expenseStats.totalHome / expenseStats.daysCount, homeCurr, 2)}
                    </span>
                  </div>
                  <div className="meta-stat">
                    <span className="meta-stat-label">Budget Target ({homeCurr})</span>
                    <input
                      type="number"
                      aria-label="Expense tracker budget target"
                      className="form-control"
                      style={{ height: "36px", maxWidth: "150px" }}
                      value={trackerBudgetCap}
                      onChange={(e) => setTrackerBudgetCap(e.target.value)}
                    />
                  </div>
                  <div className="meta-stat">
                    <span className="meta-stat-label">Remaining ({homeCurr})</span>
                    <span
                      className="meta-stat-value"
                      style={{
                        color:
                          expenseStats.remainingHome >= 0
                            ? "var(--color-success)"
                            : "var(--color-danger)",
                      }}
                    >
                      {formatMoney(expenseStats.remainingHome, homeCurr, 2)}
                    </span>
                  </div>
                </div>

                {expenseStats.catList.length > 0 && (
                  <div className="breakdown-list">
                    <h4>Spending Breakdown ({homeCurr})</h4>
                    {expenseStats.catList.map((row) => (
                      <div key={row.cat} className="breakdown-row">
                        <div className="breakdown-top">
                          <span>{row.cat}</span>
                          <span>
                            <strong>{formatMoney(row.val, homeCurr, 2)}</strong> ({row.pct}%)
                          </span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${row.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {expenses.length > 0 ? (
                  <div className="trips-grid">
                    {expenses.map((ex) => {
                      const inHome = convertCurrencyAmount(
                        ex.amount,
                        ex.currency || homeCurr,
                        homeCurr,
                        rates
                      );
                      return (
                        <div key={ex.id} className="trip-card" style={{ padding: "16px" }}>
                          <div className="trip-card-top">
                            <div>
                              <span className="day-pill" style={{ marginBottom: "6px" }}>
                                {ex.category}
                              </span>
                              <h4>{ex.note}</h4>
                              <span style={{ fontSize: "0.82rem", color: "var(--color-muted)" }}>
                                {ex.date}
                              </span>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <strong>{formatMoney(ex.amount, ex.currency || homeCurr, 2)}</strong>
                              {ex.currency !== homeCurr && (
                                <div style={{ fontSize: "0.8rem", color: "var(--color-muted)" }}>
                                  ≈ {formatMoney(inHome, homeCurr, 2)}
                                </div>
                              )}
                            </div>
                          </div>
                          <div>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline"
                              style={{ color: "var(--color-danger)" }}
                              onClick={() => deleteExpense(ex.id)}
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="empty-state">
                    <h3>No expenses logged yet</h3>
                    <p>Record tea, meals, taxis, tickets, or hotel stays above to monitor your spend.</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: TRIP MEMORIES & TRAVEL DIARY */}
            {activeTab === "memories" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
                <form className="info-panel" onSubmit={handleCreateMemory}>
                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "8px", marginBottom: "14px" }}>
                    <h4>Add Private Travel Diary Entry</h4>
                    <span style={{ fontSize: "0.8rem", color: "var(--color-muted)" }}>
                      <Lock size={12} style={{ display: "inline", marginRight: "4px" }} />
                      Private to your account · Uses Cloudinary free tier (no Firebase Storage)
                    </span>
                  </div>

                  <div className="planner-grid">
                    <div className="form-field">
                      <label htmlFor="mem-caption" className="form-label">Caption</label>
                      <input
                        id="mem-caption"
                        type="text"
                        className="form-control"
                        placeholder="Sunset walk along the Seine..."
                        value={memCaption}
                        onChange={(e) => setMemCaption(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="mem-trip" className="form-label">Trip Name</label>
                      <input
                        id="mem-trip"
                        type="text"
                        className="form-control"
                        placeholder={trips[0]?.title || "Autumn Escape"}
                        value={memTrip}
                        onChange={(e) => setMemTrip(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="mem-date" className="form-label">Date</label>
                      <input
                        id="mem-date"
                        type="date"
                        className="form-control"
                        value={memDate}
                        onChange={(e) => setMemDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginTop: "12px" }}>
                    <div className="form-field">
                      <label htmlFor="mem-notes" className="form-label">Personal Notes</label>
                      <textarea
                        id="mem-notes"
                        rows={2}
                        className="form-control"
                        style={{ height: "auto", padding: "10px 14px" }}
                        placeholder="Write your reflections or favorite food spot..."
                        value={memNotes}
                        onChange={(e) => setMemNotes(e.target.value)}
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="mem-photo-url" className="form-label">
                        Photo URL or Upload ({isCloudinaryReady ? "Cloudinary Ready" : "Configure Cloudinary in .env.local"})
                      </label>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <input
                          id="mem-photo-url"
                          type="url"
                          className="form-control"
                          placeholder="https://... (or upload via Cloudinary)"
                          value={memPhotoUrl}
                          onChange={(e) => setMemPhotoUrl(e.target.value)}
                        />
                        <label className="btn btn-sm btn-outline" style={{ cursor: "pointer" }}>
                          <Upload size={14} />
                          {uploadingPhoto ? "Uploading..." : "Upload"}
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: "none" }}
                            disabled={uploadingPhoto}
                            onChange={(e) => handleCloudinaryUpload(e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: "14px", display: "flex", justifyContent: "flex-end" }}>
                    <button type="submit" className="btn btn-primary">
                      <Check size={16} /> Save Memory
                    </button>
                  </div>
                </form>

                {memories.length > 0 ? (
                  <div className="explore-grid">
                    {memories.map((mem) => (
                      <article key={mem.id} className="explore-card">
                        <div className="explore-media">
                          {mem.photoUrl ? (
                            <img src={mem.photoUrl} alt={mem.caption} />
                          ) : (
                            <div className="card-img-placeholder">
                              <ImageOff size={24} color="var(--color-muted)" />
                              <span>Journal note</span>
                            </div>
                          )}
                          <span className="explore-category-badge">{mem.tripTitle}</span>
                        </div>
                        <div className="explore-body">
                          <span style={{ fontSize: "0.78rem", color: "var(--color-muted)" }}>
                            {mem.date} · Private
                          </span>
                          <h3 style={{ fontSize: "1.06rem" }}>{mem.caption}</h3>
                          {mem.notes && (
                            <p style={{ fontSize: "0.88rem", color: "var(--color-muted)", flex: 1 }}>
                              {mem.notes}
                            </p>
                          )}
                          <div>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline"
                              style={{ color: "var(--color-danger)" }}
                              onClick={() => deleteMemory(mem.id)}
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <h3>Your Travel Diary is empty</h3>
                    <p>Save captions, dates, notes, and Cloudinary photos from your journeys.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
