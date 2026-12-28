"use client";

import { MotionConfig } from "framer-motion";
import { AppProvider } from "@/context/AppContext";
import AuthModal from "@/components/AuthModal";
import ProfileSettingsModal from "@/components/ProfileSettingsModal";

export default function Providers({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        {children}
        <AuthModal />
        <ProfileSettingsModal />
      </AppProvider>
    </MotionConfig>
  );
}
