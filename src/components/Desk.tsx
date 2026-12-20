import { NavLink, useLocation } from "react-router-dom";
import { FOOTER, NAV, PRODUCT } from "../data/copy";
import { useSave } from "../state/save";
import { useSkin } from "../state/skin";
import { IndexChrome } from "./IndexChrome";
import { SixRail } from "./SixRail";
import type { ReactNode } from "react";

export function Desk({ children }: { children: ReactNode }) {
  const loc = useLocation();
  const { stats } = useSave();
  const { setSkin } = useSkin();
  const path = loc.pathname === "/field" ? "/guide" : loc.pathname;
  const split = path === "/";
  const play = path === "/guide";
  const onDial = NAV.some((item) => item.to === path);
  const showAttn = stats.attention > 0 || stats.caught > 0;

  return (
    <div className="desk">
      <header className="desk-top">
        <div className="desk-brand">
          <h1>{PRODUCT.name}</h1>
          <span className="dim">{PRODUCT.version}</span>
        </div>
        <p className="desk-job">{PRODUCT.fiveSeconds}</p>
        <button type="button" className="ghost" onClick={() => setSkin("handheld")} aria-label="Handheld layout">
          Handheld
        </button>
      </header>
      <div className="desk-bar">
        <nav className="desk-nav" aria-label="Primary">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) => (isActive || item.to === path || (!onDial && item.to === "/more") ? "active" : "")}
            >
              {item.title}
            </NavLink>
          ))}
        </nav>
        <div className="desk-tools">
          <div className="desk-meters" role="group" aria-label="Roster counters">
            <span>
              BOTS <b>{stats.cap}/50</b>
            </span>
            <span>
              SIX <b>{stats.attention}/6</b>
            </span>
            {showAttn ? (
              <span>
                INDEX <b>{stats.caught}</b>
              </span>
            ) : null}
          </div>
          <IndexChrome />
        </div>
      </div>
      <div className={split ? "desk-split" : play ? "desk-play" : "desk-page"}>
        <main className="desk-main" id="screen" tabIndex={-1}>
          {children}
        </main>
        {split ? <SixRail /> : null}
      </div>
      <footer className="desk-foot">
        <p>{FOOTER}</p>
      </footer>
    </div>
  );
}
