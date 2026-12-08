import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import App from "./App.jsx"; // your existing optimizer UI
import LandingPage from "./pages/LandingPage.jsx";
import "./index.css";

// Page transition: the old page fades out, then the new one fades and rises in.
const pageVariants = {
  initial: { opacity: 0, y: 14 },
  enter: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.25, ease: "easeIn" },
  },
};

function Page({ children }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="enter"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    // Wait for the old page to leave, then start the new one at the top.
    <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Page><LandingPage /></Page>} />
        <Route path="/optimizer" element={<Page><App /></Page>} />
        {/* Fallback to hero if an unknown path is visited */}
        <Route path="*" element={<Page><LandingPage /></Page>} />
      </Routes>
    </AnimatePresence>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* Set your subpath here (e.g., GitHub Pages repo name) */}
    <BrowserRouter basename="/dnd-class-optimizer">
      {/* Honors the OS "reduce motion" setting: fades only, no movement. */}
      <MotionConfig reducedMotion="user">
        <AnimatedRoutes />
      </MotionConfig>
    </BrowserRouter>
  </React.StrictMode>
);
