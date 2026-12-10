"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const StealthModeContext = createContext(false);
const SECRET = "santa";

/** True while the admin has typed the secret word to hide draw-related links. */
export function useStealthMode() {
  return useContext(StealthModeContext);
}

/** Typing "santa" anywhere in the admin (outside form fields) toggles a
 * temporary stealth mode. State lives only in memory, so a reload resets it. */
export function StealthModeProvider({ children }: { children: ReactNode }) {
  const [stealth, setStealth] = useState(false);
  const buffer = useRef("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        buffer.current = "";
        return;
      }

      const target = event.target as HTMLElement | null;
      if (
        target?.isContentEditable ||
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT"
      ) {
        buffer.current = "";
        return;
      }

      if (!/^[a-z]$/i.test(event.key)) {
        buffer.current = "";
        return;
      }

      buffer.current = `${buffer.current}${event.key.toLowerCase()}`.slice(
        -SECRET.length,
      );

      if (buffer.current === SECRET) {
        buffer.current = "";
        setStealth((value) => !value);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <StealthModeContext.Provider value={stealth}>
      {children}
    </StealthModeContext.Provider>
  );
}
