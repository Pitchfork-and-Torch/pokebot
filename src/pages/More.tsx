import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Screen } from "../components/Screen";
import { FOOTER, MORE_LINKS, PRODUCT, SOURCE_URL } from "../data/copy";
import { useSave } from "../state/save";

export function More() {
  const api = useSave();
  const nav = useNavigate();
  const [armed, setArmed] = useState(false);
  const [note, setNote] = useState("");

  return (
    <Screen title="More">
      <p className="lede">{PRODUCT.fiveSeconds}</p>
      <p className="dim">Field is the walkable game. Pack, Monday, and the handheld toys live here. Paste, Six, and Box are the product.</p>
      <nav className="more-list" aria-label="More screens">
        {MORE_LINKS.map((item) => (
          <NavLink key={item.title} to={item.to}>
            {item.label}
            <span className="dim">{item.title}</span>
          </NavLink>
        ))}
      </nav>
      <div className="row">
        <button
          type="button"
          onClick={() => {
            api.startLane();
            nav("/");
          }}
        >
          Teach me (lane of hearings)
        </button>
        {armed ? (
          <>
            <button
              type="button"
              className="alert"
              onClick={() => {
                api.reset();
                setArmed(false);
                setNote("Local Index erased. Fresh save.");
              }}
            >
              Erase everything
            </button>
            <button type="button" className="ghost" onClick={() => setArmed(false)}>
              Keep it
            </button>
          </>
        ) : (
          <button
            type="button"
            className="alert"
            onClick={() => {
              setArmed(true);
              setNote("");
            }}
          >
            Reset local Index
          </button>
        )}
      </div>
      <div role="status">
        {armed ? (
          <p className="hearing-lecture">
            This erases {api.stats.caught} caught, the six, and the log from this browser. Copy INDEX.md first if you want it back.
          </p>
        ) : note ? (
          <p className="hearing-lecture">{note}</p>
        ) : null}
      </div>
      <div className="about">
        <p>
          {PRODUCT.name} {PRODUCT.title} {PRODUCT.version}. MIT licensed. <a href={SOURCE_URL}>Source on GitHub</a>.
        </p>
        <p className="about-legal">{FOOTER}</p>
      </div>
    </Screen>
  );
}
