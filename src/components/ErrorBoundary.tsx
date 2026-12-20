import { Component, type ReactNode } from "react";
import { FOOTER, PRODUCT } from "../data/copy";
import { SAVE_KEY } from "../lib/storage";

interface State {
  failed: boolean;
  armed: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false, armed: false };

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true };
  }

  private reload = () => {
    window.location.reload();
  };

  private reset = () => {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      /* storage is unavailable, so there is nothing to clear */
    }
    window.location.reload();
  };

  render() {
    if (!this.state.failed) return this.props.children;
    const { armed } = this.state;
    return (
      <div className="stage static">
        <div className="housing">
          <div className="brand-lock" aria-hidden="true">
            Field Guide System
            <strong>POKEBOT</strong>
            {PRODUCT.version} handheld
          </div>
          <div className="bezel">
            <div className="screen">
              <main className="screen-main" id="screen" tabIndex={-1}>
                <div className="screen-body">
                  <div className="boot notice" role="alert">
                    <p className="boot-sys">SYSTEM FAULT</p>
                    <h1 className="boot-mark">HALT</h1>
                    <p className="notice-body">
                      The guide tripped on something. Your Index is still saved in this browser. Reload first.
                    </p>
                    <div className="notice-links">
                      <button type="button" className="primary" onClick={this.reload}>
                        Reload
                      </button>
                      {armed ? (
                        <>
                          <button type="button" className="alert" onClick={this.reset}>
                            Erase and reload
                          </button>
                          <button type="button" className="ghost" onClick={() => this.setState({ armed: false })}>
                            Keep it
                          </button>
                        </>
                      ) : (
                        <button type="button" className="ghost" onClick={() => this.setState({ armed: true })}>
                          Reset local Index
                        </button>
                      )}
                    </div>
                    {armed ? (
                      <p className="notice-body dim">Erasing removes every caught bot from this browser. It cannot be undone.</p>
                    ) : null}
                  </div>
                </div>
              </main>
              <footer className="screen-status">
                <p>{FOOTER}</p>
              </footer>
            </div>
          </div>
          <div className="ports" aria-hidden="true">
            <span>
              <i className="led" />
              Fault
            </span>
            <span>Reload to resume</span>
          </div>
        </div>
      </div>
    );
  }
}
