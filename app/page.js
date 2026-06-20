"use client";

import { useMemo, useState } from "react";

const RATES = [5, 12, 18, 28];

function formatINR(n) {
  if (!isFinite(n)) return "0.00";
  return n.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function Page() {
  const [amount, setAmount] = useState("10000");
  const [mode, setMode] = useState("exclusive"); // exclusive | inclusive
  const [supply, setSupply] = useState("intra"); // intra | inter
  const [rate, setRate] = useState(18);
  const [customRate, setCustomRate] = useState("");
  const [useCustom, setUseCustom] = useState(false);

  const effectiveRate = useCustom
    ? Math.max(0, Math.min(100, parseFloat(customRate) || 0))
    : rate;

  const result = useMemo(() => {
    const amt = parseFloat(amount) || 0;
    const r = effectiveRate;
    let taxable, gst, total;

    if (mode === "exclusive") {
      taxable = amt;
      gst = (amt * r) / 100;
      total = amt + gst;
    } else {
      total = amt;
      taxable = r > -100 ? (amt * 100) / (100 + r) : amt;
      gst = total - taxable;
    }

    const half = gst / 2;
    return {
      taxable,
      gst,
      total,
      cgst: half,
      sgst: half,
      igst: gst,
    };
  }, [amount, mode, effectiveRate]);

  const hasValue = (parseFloat(amount) || 0) > 0;

  return (
    <main className="page">
      <div className="topbar">
        <div className="brandmark">
          <span className="glyph">₹</span>
          <span className="word">Chalan</span>
        </div>
        <div className="meta">GST Calculator · FY 2026–27</div>
      </div>

      <section className="hero">
        <div>
          <div className="eyebrow">Free · No login · Instant</div>
          <h1>
            Know your GST,
            <br />
            to the <em>last rupee.</em>
          </h1>
          <p className="lede">
            Add GST on top of a price, or pull it back out of one that already
            includes tax. Pick a slab, get the CGST + SGST or IGST split, and
            see the total — built for the same five-minute math every
            freelancer and shop owner in India ends up doing by hand.
          </p>
        </div>
        <div className="hero-side">
          <strong>Why this exists</strong>
          I kept opening a calculator app and doing GST math longhand before
          sending quotes — this replaces that with one screen.
        </div>
      </section>

      <div className="chalan-wrap">
        <div className="chalan">
          <div
            className={`stamp ${hasValue ? "show" : ""}`}
            aria-hidden="true"
          >
            <span className="s1">CALCULATED</span>
            <span className="s2">GST</span>
            <span className="s3">VERIFIED</span>
          </div>

          <div className="chalan-head">
            <span className="title">Tax Working</span>
            <span className="tag">Form GST-CALC</span>
          </div>

          <div className="chalan-body">
            <div className="field-row">
              <div className="field">
                <label htmlFor="amount">
                  {mode === "exclusive" ? "Amount before GST" : "Amount including GST"}
                </label>
                <div className="amount-input">
                  <span className="rupee">₹</span>
                  <input
                    id="amount"
                    inputMode="decimal"
                    type="number"
                    min="0"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="field-row" style={{ marginBottom: 20 }}>
              <div className="field">
                <label>Direction</label>
                <div className="seg" role="tablist" aria-label="GST direction">
                  <button
                    type="button"
                    className={mode === "exclusive" ? "active" : ""}
                    onClick={() => setMode("exclusive")}
                  >
                    Add GST
                  </button>
                  <button
                    type="button"
                    className={mode === "inclusive" ? "active" : ""}
                    onClick={() => setMode("inclusive")}
                  >
                    Remove GST
                  </button>
                </div>
              </div>

              <div className="field">
                <label>Supply type</label>
                <div className="seg" role="tablist" aria-label="Supply type">
                  <button
                    type="button"
                    className={supply === "intra" ? "active" : ""}
                    onClick={() => setSupply("intra")}
                  >
                    Same state (CGST+SGST)
                  </button>
                  <button
                    type="button"
                    className={supply === "inter" ? "active" : ""}
                    onClick={() => setSupply("inter")}
                  >
                    Other state (IGST)
                  </button>
                </div>
              </div>
            </div>

            <div className="field" style={{ marginBottom: 6 }}>
              <label>GST slab</label>
              <div className="rate-pills">
                {RATES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`pill ${!useCustom && rate === r ? "active" : ""}`}
                    onClick={() => {
                      setUseCustom(false);
                      setRate(r);
                    }}
                  >
                    {r}%
                  </button>
                ))}
                <span className={`pill-custom ${useCustom ? "active" : ""}`}>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="Custom"
                    value={customRate}
                    onFocus={() => setUseCustom(true)}
                    onChange={(e) => {
                      setUseCustom(true);
                      setCustomRate(e.target.value);
                    }}
                  />
                  <span>%</span>
                </span>
              </div>
            </div>
          </div>

          <div className="ledger">
            <div className="ledger-line dotted">
              <span className="lbl">Taxable value</span>
              <span className="val">₹ {formatINR(result.taxable)}</span>
            </div>

            {supply === "intra" ? (
              <>
                <div className="ledger-line dotted">
                  <span className="lbl">CGST ({(effectiveRate / 2).toFixed(2)}%)</span>
                  <span className="val">₹ {formatINR(result.cgst)}</span>
                </div>
                <div className="ledger-line dotted">
                  <span className="lbl">SGST ({(effectiveRate / 2).toFixed(2)}%)</span>
                  <span className="val">₹ {formatINR(result.sgst)}</span>
                </div>
              </>
            ) : (
              <div className="ledger-line dotted">
                <span className="lbl">IGST ({effectiveRate}%)</span>
                <span className="val">₹ {formatINR(result.igst)}</span>
              </div>
            )}

            <div className="ledger-line">
              <span className="lbl">Total GST</span>
              <span className="val">₹ {formatINR(result.gst)}</span>
            </div>

            <div className="ledger-total">
              <span className="lbl">
                {mode === "exclusive" ? "Total payable" : "Total (incl. GST)"}
              </span>
              <span className="val">₹ {formatINR(result.total)}</span>
            </div>
          </div>

          <div className="perforation" aria-hidden="true" />

          <div className="counterfoil">
            <div className="who">
              <strong>Varun Walia</strong>
              <br />
              <a href="mailto:varunwalia608@gmail.com">
                varunwalia608@gmail.com
              </a>
            </div>
            <a
              className="btn-dh"
              href="https://digitalheroesco.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Built for Digital Heroes <span className="arrow">→</span>
            </a>
          </div>
        </div>
      </div>

      <p className="foot-note">
        Standard Indian GST slabs are 5%, 12%, 18% and 28% — enter a custom
        rate for anything outside those.
      </p>

      <section className="info-strip">
        <div className="item">
          <div className="num">01</div>
          <h3>Add GST</h3>
          <p>
            Start from a price before tax. The calculator applies your slab
            on top and shows what the customer actually pays.
          </p>
        </div>
        <div className="item">
          <div className="num">02</div>
          <h3>Remove GST</h3>
          <p>
            Start from a price that already includes GST — like an MRP — and
            see the taxable value and tax hidden inside it.
          </p>
        </div>
        <div className="item">
          <div className="num">03</div>
          <h3>CGST / SGST / IGST</h3>
          <p>
            Same-state sales split the tax evenly into CGST and SGST.
            Inter-state sales charge the full amount as IGST instead.
          </p>
        </div>
      </section>
    </main>
  );
}
