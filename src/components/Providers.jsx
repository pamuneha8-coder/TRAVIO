"use client";

import { AppProvider } from "@/context/AppContext";
import AuthModal from "@/components/AuthModal";
import ProfileSettingsModal from "@/components/ProfileSettingsModal";

export default function Providers({ children }) {
  return (
    <AppProvider>
      {children}
      <AuthModal />
      <ProfileSettingsModal />
    </AppProvider>
  );
}
