"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  signOut,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, db, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import {
  DEFAULT_FALLBACK_RATES,
  getCurrencyForCountry,
} from "@/lib/currency";
import { FALLBACK_COUNTRIES } from "@/data/countriesFallback";
import { POPULAR_DESTINATIONS, SAMPLE_STARTER_TRIPS } from "@/data/travelData";

const AppContext = createContext(null);

const STORAGE_KEYS = {
  trips: "travio_trips_v1",
  saved: "travio_saved_destinations_v1",
  expenses: "travio_expenses_v1",
  groupTrips: "travio_group_trips_v1",
  memories: "travio_memories_v1",
  settings: "travio_user_settings_v1",
};

const DEFAULT_SETTINGS = {
  homeCountryCode: "US",
  homeCountryName: "United States",
  homeCurrency: "USD",
  language: "en",
  onboarded: false,
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [customDestinations, setCustomDestinations] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [countries, setCountries] = useState(FALLBACK_COUNTRIES);
  const [ratesInfo, setRatesInfo] = useState({
    rates: DEFAULT_FALLBACK_RATES,
    updatedAt: "Initial reference",
    provider: "TRAVIO Fallback",
    isEstimated: true,
    isFallback: true,
  });

  const [trips, setTrips] = useState([]);
  const [savedDestinations, setSavedDestinations] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [groupTrips, setGroupTrips] = useState([]);
  const [memories, setMemories] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState("login");
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? "" : prev));
    }, 3400);
  }, []);

  // Load worldwide countries + live exchange rates on mount
  useEffect(() => {
    fetch("/api/countries")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.countries) && d.countries.length > 0) {
          setCountries(d.countries);
        }
      })
      .catch(() => {});

    fetch("/api/exchange-rates")
      .then((r) => r.json())
      .then((d) => {
        if (d?.rates) {
          setRatesInfo({
            rates: d.rates,
            updatedAt: d.updatedAt,
            provider: d.provider || "open.er-api.com",
            isEstimated: Boolean(d.isEstimated),
            isFallback: Boolean(d.isFallback),
          });
        }
      })
      .catch(() => {});
  }, []);

  // Hydrate local fallback state when Firebase is not configured or before login
  useEffect(() => {
    if (isFirebaseConfigured) return;
    try {
      const s = localStorage.getItem(STORAGE_KEYS.settings);
      if (s) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(s) });

      const t = localStorage.getItem(STORAGE_KEYS.trips);
      setTrips(t ? JSON.parse(t) : SAMPLE_STARTER_TRIPS);

      const sv = localStorage.getItem(STORAGE_KEYS.saved);
      setSavedDestinations(
        sv ? JSON.parse(sv) : [POPULAR_DESTINATIONS[2], POPULAR_DESTINATIONS[3]]
      );

      const ex = localStorage.getItem(STORAGE_KEYS.expenses);
      setExpenses(ex ? JSON.parse(ex) : []);

      const gt = localStorage.getItem(STORAGE_KEYS.groupTrips);
      setGroupTrips(gt ? JSON.parse(gt) : []);

      const mem = localStorage.getItem(STORAGE_KEYS.memories);
      setMemories(mem ? JSON.parse(mem) : []);
    } catch {
      setTrips(SAMPLE_STARTER_TRIPS);
      setSavedDestinations([]);
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist localStorage in guest/unconfigured mode
  useEffect(() => {
    if (!hydrated || isFirebaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
      localStorage.setItem(STORAGE_KEYS.trips, JSON.stringify(trips));
      localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedDestinations));
      localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(expenses));
      localStorage.setItem(STORAGE_KEYS.groupTrips, JSON.stringify(groupTrips));
      localStorage.setItem(STORAGE_KEYS.memories, JSON.stringify(memories));
    } catch {
      // Ignore storage quota issues
    }
  }, [hydrated, settings, trips, savedDestinations, expenses, groupTrips, memories]);

  // Firebase Auth & Firestore private user listeners (Spark plan)
  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setAuthLoading(false);
      return;
    }

    let unsubUserDoc = null;
    let unsubTrips = null;
    let unsubWishlist = null;
    let unsubExpenses = null;
    let unsubGroups = null;
    let unsubMemories = null;
    let unsubCustomDest = null;

    const cleanupSubs = () => {
      if (unsubUserDoc) unsubUserDoc();
      if (unsubTrips) unsubTrips();
      if (unsubWishlist) unsubWishlist();
      if (unsubExpenses) unsubExpenses();
      if (unsubGroups) unsubGroups();
      if (unsubMemories) unsubMemories();
    };

    unsubCustomDest = onSnapshot(
      collection(db, "customDestinations"),
      (snap) => {
        setCustomDestinations(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {}
    );

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      cleanupSubs();
      setUser(firebaseUser);
      setAuthLoading(false);

      if (!firebaseUser) {
        setIsAdmin(false);
        // Clear private user state on sign-out so no other user's data remains visible
        setTrips([]);
        setSavedDestinations([]);
        setExpenses([]);
        setGroupTrips([]);
        setMemories([]);
        setHydrated(true);
        return;
      }

      const uid = firebaseUser.uid;
      try {
        const adminSnap = await getDoc(doc(db, "admins", uid));
        setIsAdmin(adminSnap.exists());
      } catch {
        setIsAdmin(false);
      }
      const userDocRef = doc(db, "users", uid);

      unsubUserDoc = onSnapshot(userDocRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setSettings((prev) => ({
            ...prev,
            homeCountryCode: data.homeCountryCode || prev.homeCountryCode,
            homeCountryName: data.homeCountryName || prev.homeCountryName,
            homeCurrency: data.homeCurrency || prev.homeCurrency,
            language: data.language || prev.language,
            onboarded: Boolean(data.onboarded),
          }));
        }
      });

      unsubTrips = onSnapshot(collection(db, "users", uid, "trips"), (snap) => {
        setTrips(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });
      unsubWishlist = onSnapshot(collection(db, "users", uid, "wishlist"), (snap) => {
        setSavedDestinations(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });
      unsubExpenses = onSnapshot(collection(db, "users", uid, "expenses"), (snap) => {
        setExpenses(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });
      unsubGroups = onSnapshot(collection(db, "users", uid, "groupTrips"), (snap) => {
        setGroupTrips(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });
      unsubMemories = onSnapshot(collection(db, "users", uid, "memories"), (snap) => {
        setMemories(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });

      setHydrated(true);
    });

    return () => {
      cleanupSubs();
      if (unsubCustomDest) unsubCustomDest();
      unsubAuth();
    };
  }, []);

  // Auth Actions
  const loginWithGoogle = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      throw new Error("Firebase is not configured yet. Add NEXT_PUBLIC_FIREBASE_* values in .env.local.");
    }
    const cred = await signInWithPopup(auth, googleProvider);
    await ensureUserDoc(cred.user);
    showToast(`Signed in as ${cred.user.displayName || cred.user.email}`);
    setAuthModalOpen(false);
    return cred.user;
  };

  const ensureUserDoc = async (firebaseUser, extra = {}) => {
    if (!db || !firebaseUser) return;
    const ref = doc(db, "users", firebaseUser.uid);
    const snap = await getDocs(collection(db, "users", firebaseUser.uid, "settings"));
    const baseData = {
      uid: firebaseUser.uid,
      email: firebaseUser.email || "",
      displayName: firebaseUser.displayName || extra.displayName || "Traveler",
      homeCountryCode: extra.homeCountryCode || settings.homeCountryCode,
      homeCountryName: extra.homeCountryName || settings.homeCountryName,
      homeCurrency: extra.homeCurrency || settings.homeCurrency,
      language: settings.language,
      onboarded: Boolean(extra.homeCountryCode || snap.size > 0),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(ref, baseData, { merge: true });
    await setDoc(
      doc(db, "users", firebaseUser.uid, "settings", "preferences"),
      {
        homeCountryCode: baseData.homeCountryCode,
        homeCurrency: baseData.homeCurrency,
        language: baseData.language,
      },
      { merge: true }
    );
  };

  const registerWithEmail = async ({
    name,
    email,
    password,
    homeCountryCode,
    homeCurrency,
  }) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error("Firebase is not configured yet. Add NEXT_PUBLIC_FIREBASE_* values in .env.local.");
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name) {
      await updateProfile(cred.user, { displayName: name });
    }
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Verification email dispatch best-effort
    }
    const countryObj = countries.find((c) => c.code === homeCountryCode);
    const derivedCurrency =
      homeCurrency || getCurrencyForCountry(homeCountryCode, countries);

    setSettings((prev) => ({
      ...prev,
      homeCountryCode,
      homeCountryName: countryObj?.name || homeCountryCode,
      homeCurrency: derivedCurrency,
      onboarded: true,
    }));

    await ensureUserDoc(cred.user, {
      displayName: name,
      homeCountryCode,
      homeCountryName: countryObj?.name || homeCountryCode,
      homeCurrency: derivedCurrency,
    });
    showToast(`Welcome to TRAVIO, ${name || email}!`);
    setAuthModalOpen(false);
    return cred.user;
  };

  const loginWithEmail = async (email, password) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error("Firebase is not configured yet. Add NEXT_PUBLIC_FIREBASE_* values in .env.local.");
    }
    const cred = await signInWithEmailAndPassword(auth, email, password);
    showToast(`Welcome back, ${cred.user.displayName || cred.user.email}`);
    setAuthModalOpen(false);
    return cred.user;
  };

  const resetPassword = async (email) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error("Firebase is not configured yet. Add NEXT_PUBLIC_FIREBASE_* values in .env.local.");
    }
    await sendPasswordResetEmail(auth, email);
    showToast(`Password reset email sent to ${email}`);
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
      showToast("Signed out securely");
    }
  };

  // Update Settings (Country / Currency / Language) without deleting existing trips
  const updateSettings = async (patch) => {
    const next = { ...settings, ...patch };
    if (patch.homeCountryCode && !patch.homeCurrency) {
      const countryObj = countries.find((c) => c.code === patch.homeCountryCode);
      next.homeCountryName = countryObj?.name || patch.homeCountryCode;
      next.homeCurrency = getCurrencyForCountry(patch.homeCountryCode, countries);
    }
    setSettings(next);

    if (isFirebaseConfigured && db && user) {
      try {
        await setDoc(
          doc(db, "users", user.uid),
          {
            homeCountryCode: next.homeCountryCode,
            homeCountryName: next.homeCountryName,
            homeCurrency: next.homeCurrency,
            language: next.language,
            onboarded: true,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
        await setDoc(
          doc(db, "users", user.uid, "settings", "preferences"),
          {
            homeCountryCode: next.homeCountryCode,
            homeCurrency: next.homeCurrency,
            language: next.language,
          },
          { merge: true }
        );
      } catch {
        // Keep local preference update
      }
    }
  };

  // CRUD helpers (Firestore when signed in, localStorage otherwise)
  const saveTrip = async (trip) => {
    if (isFirebaseConfigured && !user) {
      setAuthInitialMode("login");
      setAuthModalOpen(true);
      showToast("Please sign in to save trips to your private account");
      return false;
    }
    const exists = trips.some((t) => t.id === trip.id);
    if (exists) return true;

    if (isFirebaseConfigured && db && user) {
      await setDoc(doc(db, "users", user.uid, "trips", trip.id), trip);
    } else {
      setTrips((prev) => [trip, ...prev]);
    }
    showToast(`Saved "${trip.title}" to My Trips`);
    return true;
  };

  const updateTrip = async (tripId, updatedFields) => {
    if (isFirebaseConfigured && db && user) {
      await updateDoc(doc(db, "users", user.uid, "trips", tripId), updatedFields);
    } else {
      setTrips((prev) =>
        prev.map((t) => (t.id === tripId ? { ...t, ...updatedFields } : t))
      );
    }
    showToast("Trip details updated");
  };

  const deleteTrip = async (tripId) => {
    if (isFirebaseConfigured && db && user) {
      await deleteDoc(doc(db, "users", user.uid, "trips", tripId));
    } else {
      setTrips((prev) => prev.filter((t) => t.id !== tripId));
    }
    showToast("Trip removed from My Trips");
  };

  const toggleSaveDestination = async (dest) => {
    if (isFirebaseConfigured && !user) {
      setAuthInitialMode("login");
      setAuthModalOpen(true);
      showToast("Please sign in to save destinations to your wishlist");
      return;
    }
    const exists = savedDestinations.some((d) => d.id === dest.id);
    if (isFirebaseConfigured && db && user) {
      const ref = doc(db, "users", user.uid, "wishlist", dest.id);
      if (exists) {
        await deleteDoc(ref);
        showToast(`Removed ${dest.name} from wishlist`);
      } else {
        await setDoc(ref, dest);
        showToast(`Saved ${dest.name} to wishlist`);
      }
    } else {
      if (exists) {
        setSavedDestinations((prev) => prev.filter((d) => d.id !== dest.id));
        showToast(`Removed ${dest.name} from saved destinations`);
      } else {
        setSavedDestinations((prev) => [dest, ...prev]);
        showToast(`Saved ${dest.name} to My Trips`);
      }
    }
  };

  const addExpense = async (expense) => {
    if (isFirebaseConfigured && !user) {
      setAuthModalOpen(true);
      showToast("Please sign in to record private expenses");
      return;
    }
    const record = { id: `exp-${Date.now()}`, ...expense, createdAt: new Date().toISOString() };
    if (isFirebaseConfigured && db && user) {
      await setDoc(doc(db, "users", user.uid, "expenses", record.id), record);
    } else {
      setExpenses((prev) => [record, ...prev]);
    }
    showToast("Expense recorded");
  };

  const deleteExpense = async (expenseId) => {
    if (isFirebaseConfigured && db && user) {
      await deleteDoc(doc(db, "users", user.uid, "expenses", expenseId));
    } else {
      setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
    }
    showToast("Expense removed");
  };

  const saveGroupTrip = async (groupTrip) => {
    if (isFirebaseConfigured && !user) {
      setAuthModalOpen(true);
      showToast("Please sign in to manage group trips");
      return;
    }
    if (isFirebaseConfigured && db && user) {
      await setDoc(doc(db, "users", user.uid, "groupTrips", groupTrip.id), groupTrip);
    } else {
      setGroupTrips((prev) => {
        const exists = prev.some((g) => g.id === groupTrip.id);
        return exists
          ? prev.map((g) => (g.id === groupTrip.id ? groupTrip : g))
          : [groupTrip, ...prev];
      });
    }
  };

  const deleteGroupTrip = async (groupId) => {
    if (isFirebaseConfigured && db && user) {
      await deleteDoc(doc(db, "users", user.uid, "groupTrips", groupId));
    } else {
      setGroupTrips((prev) => prev.filter((g) => g.id !== groupId));
    }
    showToast("Group trip deleted");
  };

  const addMemory = async (memory) => {
    if (isFirebaseConfigured && !user) {
      setAuthModalOpen(true);
      showToast("Please sign in to save private travel memories");
      return;
    }
    const record = { id: `mem-${Date.now()}`, ...memory, createdAt: new Date().toISOString() };
    if (isFirebaseConfigured && db && user) {
      await setDoc(doc(db, "users", user.uid, "memories", record.id), record);
    } else {
      setMemories((prev) => [record, ...prev]);
    }
    showToast("Memory added to Travel Diary");
  };

  const deleteMemory = async (memId) => {
    if (isFirebaseConfigured && db && user) {
      await deleteDoc(doc(db, "users", user.uid, "memories", memId));
    } else {
      setMemories((prev) => prev.filter((m) => m.id !== memId));
    }
    showToast("Memory deleted");
  };

  const restoreSampleTrips = () => {
    SAMPLE_STARTER_TRIPS.forEach((t) => saveTrip(t));
  };

  const openAuthModal = (mode = "login") => {
    setAuthInitialMode(mode);
    setAuthModalOpen(true);
  };

  return (
    <AppContext.Provider
      value={{
        isFirebaseConfigured,
        user,
        isAdmin,
        customDestinations,
        authLoading,
        isPrivateUnlocked: !isFirebaseConfigured || Boolean(user),
        settings,
        updateSettings,
        countries,
        ratesInfo,
        trips,
        savedDestinations,
        expenses,
        groupTrips,
        memories,
        saveTrip,
        updateTrip,
        deleteTrip,
        toggleSaveDestination,
        addExpense,
        deleteExpense,
        saveGroupTrip,
        deleteGroupTrip,
        addMemory,
        deleteMemory,
        restoreSampleTrips,
        loginWithGoogle,
        registerWithEmail,
        loginWithEmail,
        resetPassword,
        logout,
        authModalOpen,
        setAuthModalOpen,
        authInitialMode,
        openAuthModal,
        settingsModalOpen,
        setSettingsModalOpen,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
