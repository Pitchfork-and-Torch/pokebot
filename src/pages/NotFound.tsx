import { Link, useLocation } from "react-router-dom";
import { Screen } from "../components/Screen";
import { NOT_FOUND_TITLE } from "../data/copy";

export function NotFound() {
  const loc = useLocation();
  return (
    <Screen title={NOT_FOUND_TITLE}>
      <div className="boot notice">
        <p className="boot-sys">ERROR 404</p>
        <h2 className="boot-mark">NO PLATE</h2>
        <p className="notice-body">
          No screen answers to <span className="notice-path">{loc.pathname}</span>. Your Index is where you left it.
        </p>
        <div className="notice-links">
          <Link className="btn primary" to="/guide">
            Walk the field
          </Link>
          <Link className="btn" to="/">
            Paste
          </Link>
        </div>
      </div>
    </Screen>
  );
}
