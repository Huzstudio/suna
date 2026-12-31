import { blockSetup } from "./setup";
import { useExpandedPreview } from "./use-expanded-preview";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ExpandIcon,
  ContractIcon,
  LockClosedIcon,
  ShieldCheckmarkIcon,
  DocumentTextIcon,
  PeopleIcon,
  MailIcon,
  AlertCircleIcon,
  LayersIcon,
  GridIcon,
  PieChartIcon,
  LogInIcon,
  PersonAddIcon,
  KeyIcon,
  SettingsIcon,
  PersonIcon,
  CardIcon,
  WalletIcon,
  ReceiptIcon,
  ListIcon,
  MenuIcon,
  AppsIcon,
  RocketIcon,
  SparklesIcon,
  StorefrontIcon,
  DesktopIcon,
  PhonePortraitIcon,
  SunnyIcon,
  MoonIcon,
  CopyIcon,
  CheckmarkIcon,
} from "@huzstudio/suna-icons";
import Dashboard from "../blocks/dashboard";
import Analytics from "../blocks/analytics";
import Login from "../blocks/login";
import Register from "../blocks/register";
import Recovery from "../blocks/recovery";
import Profile from "../blocks/profile";
import Settings from "../blocks/settings";
import Pricing from "../blocks/pricing";
import Subscription from "../blocks/subscription";
import Checkout from "../blocks/checkout";
import Invoice from "../blocks/invoice";
import Transactions from "../blocks/transactions";
import Sidebar from "../blocks/sidebar";
import Shell from "../blocks/shell";
import Onboarding from "../blocks/onboarding";
import Landing from "../blocks/landing";
import ResetPassword from "../blocks/reset-password";
import TwoFactor from "../blocks/two-factor";
import AccountSecurity from "../blocks/account-security";
import BillingDetails from "../blocks/billing-details";
import TeamManagement from "../blocks/team-management";
import InviteMembers from "../blocks/invite-members";
import Contact from "../blocks/contact";
import ErrorPages from "../blocks/error-pages";
declare const BLOCK_SOURCES: Record<string, string>;
const sources = BLOCK_SOURCES;
const pages = [
  ["dashboard", "Dashboard", "Analytics", GridIcon, Dashboard],
  ["analytics", "Traffic analytics", "Analytics", PieChartIcon, Analytics],
  ["login", "Login", "Account", LogInIcon, Login],
  ["register", "Register", "Account", PersonAddIcon, Register],
  ["recovery", "Forgot password", "Account", KeyIcon, Recovery],
  ["reset-password", "Reset password", "Account", LockClosedIcon, ResetPassword],
  ["two-factor", "Two-factor authentication", "Account", ShieldCheckmarkIcon, TwoFactor],
  ["profile", "Profile", "Account", PersonIcon, Profile],
  ["settings", "Settings", "Account", SettingsIcon, Settings],
  ["account-security", "Account security", "Account", ShieldCheckmarkIcon, AccountSecurity],
  ["pricing", "Pricing", "Billing", StorefrontIcon, Pricing],
  ["subscription", "Subscription", "Billing", CardIcon, Subscription],
  ["billing-details", "Billing details", "Billing", DocumentTextIcon, BillingDetails],
  ["checkout", "Checkout", "Billing", WalletIcon, Checkout],
  ["invoice", "Invoice", "Billing", ReceiptIcon, Invoice],
  ["transactions", "Transaction history", "Billing", ListIcon, Transactions],
  ["sidebar", "Sidebar", "Application", MenuIcon, Sidebar],
  ["shell", "Application shell", "Application", AppsIcon, Shell],
  ["onboarding", "Onboarding", "Application", RocketIcon, Onboarding],
  ["team-management", "Team management", "Workspace", PeopleIcon, TeamManagement],
  ["invite-members", "Invite members", "Workspace", PersonAddIcon, InviteMembers],
  ["landing", "Landing page", "Application", SparklesIcon, Landing],
  ["contact", "Contact form", "Marketing", MailIcon, Contact],
  ["error-pages", "Error pages", "Feedback", AlertCircleIcon, ErrorPages],
] as const;
function Gallery() {
  const [hash, go] = useState(location.hash);
  const [dark, toggle] = useState(false);
  const [mobile, resize] = useState(false);
  const [tab, view] = useState(0);
  const [message, report] = useState("");
  const [id, title, , , Block] = pages.find(([key]) => hash === "#" + key) ?? pages[0];
  const { container, expanded, toggleExpanded } = useExpandedPreview();
  const Expand = expanded ? ContractIcon : ExpandIcon;
  const { install, styles } = blockSetup(sources[id + ".tsx"]);
  const setup = `# In a React 19.3.1+ project
${install}

# Add these imports to your entry file
${styles}

# Save ${id}.tsx and blocks.css in the same folder.
# Set data-theme="light" or data-theme="dark" on the root element.`;
  const Theme = dark ? SunnyIcon : MoonIcon;
  const file = tab === 2 ? "blocks.css" : id + ".tsx";
  const code = tab === 3 ? setup : sources[file];
  useEffect(() => {
    function change() {
      go(location.hash);
      view(0);
      report("");
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => report(""), 2200);
      return () => clearTimeout(timer);
    }
  }, [message]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      report("Copied");
    } catch {
      const area = document.createElement("textarea");
      area.value = code;
      document.body.append(area);
      area.select();
      const success = document.execCommand("copy");
      area.remove();
      if (!success) view(tab || 1);
      report(success ? "Copied" : "Copy manually");
    }
  }
  return (
    <div className="gallery">
      <aside>
        <div className="brand">
          <span>
            <LayersIcon size={22} />
          </span>
          Suna Blocks
        </div>
        <nav aria-label="Blocks">
          {pages.map(([key, label, group, Icon], i) => (
            <div key={key}>
              {pages[i - 1]?.[2] !== group && <h2>{group}</h2>}
              <a href={"#" + key} aria-current={id === key ? "page" : undefined}>
                <Icon size={17} />
                {label}
              </a>
            </div>
          ))}
        </nav>
        <select
          aria-label="Select block"
          value={id}
          onChange={(e) => (location.hash = e.target.value)}
        >
          {pages.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </aside>
      <main>
        <header>
          <div>
            <span>Blocks</span>
            <span>/</span>
            <h1>{title}</h1>
          </div>
          <div>
            <small>0.4.0</small>
            <button aria-label={dark ? "Light theme" : "Dark theme"} onClick={() => toggle(!dark)}>
              <Theme size={20} />
            </button>
          </div>
        </header>
        <div className="frame" ref={container} data-expanded={expanded}>
          <div className="tools">
            <div>
              {["Preview", "React", "CSS", "Setup"].map((name, i) => (
                <button
                  key={name}
                  aria-pressed={i === tab}
                  onClick={() => {
                    view(i);
                    report("");
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
            <div>
              {(!tab || expanded) && (
                <div className="devices">
                  <button
                    aria-label={expanded ? "Exit full screen" : "Full screen"}
                    onClick={toggleExpanded}
                  >
                    <Expand size={18} />
                  </button>
                  <button aria-label="Desktop" aria-pressed={!mobile} onClick={() => resize(false)}>
                    <DesktopIcon size={18} />
                  </button>
                  <button aria-label="Mobile" aria-pressed={mobile} onClick={() => resize(true)}>
                    <PhonePortraitIcon size={18} />
                  </button>
                </div>
              )}
              <button className="copy" onClick={copy}>
                {message === "Copied" ? <CheckmarkIcon size={16} /> : <CopyIcon size={16} />}
                <span aria-live="polite">
                  {message || (tab === 2 ? "Copy CSS" : tab === 3 ? "Copy setup" : "Copy code")}
                </span>
              </button>
            </div>
          </div>
          <div hidden={tab !== 0}>
            <div className="stage" data-mobile={mobile}>
              <Block key={id} />
            </div>
          </div>
          {tab !== 0 && (
            <div className="source">
              <b>{tab === 3 ? "Setup · " + id + ".tsx + blocks.css" : file}</b>
              <pre>
                <code>{code}</code>
              </pre>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Gallery />);
