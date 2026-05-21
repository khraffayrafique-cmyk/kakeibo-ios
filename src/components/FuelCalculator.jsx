import { useState, useEffect } from "react";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import { ArrowBack } from "@mui/icons-material";

const TABS = [
  { id: "commute",   label: "Commute",         icon: "🛣️" },
  { id: "personal",  label: "Personal Travel",  icon: "🗺️" },
  { id: "allowance", label: "Allowance",        icon: "💰" },
  { id: "summary",   label: "Summary",          icon: "📊" },
];

const defaultValues = {
  dailyKm:          64,
  bikeDaysPerWeek:  4,
  carDaysPerWeek:   0,
  bikeEfficiency:   45,
  carEfficiency:    14.5,
  personalKmBike:   400,
  personalKmCar:    400,
  monthlyAllowance: 150,
  fuelPrice:        400,
};

const STORAGE_KEY = "kakeibo_fuel_calc_v1";

function loadValues() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultValues, ...JSON.parse(raw) } : defaultValues;
  } catch { return defaultValues; }
}

/* ── Field ── */
function Field({ label, keyName, unit, hint, values, onChange, onBlur }) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <label style={{ display: "block", fontSize: 11, color: "#64748b", marginBottom: 5, fontFamily: "monospace", letterSpacing: 0.5, textTransform: "uppercase" }}>
        {label}
      </label>
      <div style={{ position: "relative" }}>
        <input
          type="number"
          value={values[keyName]}
          onChange={(e) => onChange(keyName, e.target.value)}
          onBlur={() => { setFocused(false); onBlur(keyName); }}
          onFocus={() => setFocused(true)}
          style={{
            width: "100%", background: "#111827",
            border: `1.5px solid ${focused ? "#e94560" : "#2d3748"}`,
            borderRadius: 8, color: "#f1f5f9", fontSize: 15, fontWeight: 600,
            fontFamily: "monospace", padding: "10px 52px 10px 12px",
            outline: "none", boxSizing: "border-box",
            transition: "border-color 0.2s, box-shadow 0.2s",
            boxShadow: focused ? "0 0 0 3px rgba(233,69,96,0.15)" : "none",
          }}
        />
        {unit && (
          <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 11, color: "#475569", fontFamily: "monospace", pointerEvents: "none" }}>
            {unit}
          </span>
        )}
      </div>
      {hint && <div style={{ fontSize: 11, color: "#374151", marginTop: 4, fontFamily: "monospace" }}>{hint}</div>}
    </div>
  );
}

/* ── Day Picker ── */
function DayPicker({ label, keyName, max, values, onChange }) {
  const val = values[keyName];
  return (
    <div>
      <label style={{ display: "block", fontSize: 11, color: "#64748b", marginBottom: 8, fontFamily: "monospace", letterSpacing: 0.5, textTransform: "uppercase" }}>
        {label}
      </label>
      <div style={{ display: "flex", gap: 8 }}>
        {Array.from({ length: max + 1 }, (_, i) => (
          <button key={i} onClick={() => onChange(keyName, i)} style={{
            width: 40, height: 40, borderRadius: 8, border: "none",
            background: val === i ? "#e94560" : "#1e293b",
            color: val === i ? "#fff" : "#64748b",
            fontFamily: "monospace", fontSize: 16, fontWeight: 700,
            cursor: "pointer", transition: "all 0.15s ease",
            transform: val === i ? "scale(1.1)" : "scale(1)",
            boxShadow: val === i ? "0 4px 12px rgba(233,69,96,0.3)" : "none",
          }}>
            {i}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Gauge ── */
function Gauge({ value, max, color }) {
  const pct = Math.min((value / (max || 1)) * 100, 100);
  return (
    <div style={{ width: "100%", background: "#1e293b", borderRadius: 8, height: 8, overflow: "hidden", marginTop: 6 }}>
      <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 8, transition: "width 0.5s ease" }} />
    </div>
  );
}

/* ── Summary View ── */
function SummaryView({ values }) {
  const bike = values.bikeEfficiency || 1;
  const car  = values.carEfficiency  || 1;

  const commuteBikeFuel  = (values.bikeDaysPerWeek * values.dailyKm * 4) / bike;
  const commuteCarFuel   = (values.carDaysPerWeek  * values.dailyKm * 4) / car;
  const personalBikeFuel = (values.personalKmBike  || 0) / bike;
  const personalCarFuel  = (values.personalKmCar   || 0) / car;

  const totalBikeFuel = commuteBikeFuel + personalBikeFuel;
  const totalCarFuel  = commuteCarFuel  + personalCarFuel;
  const totalFuel     = totalBikeFuel   + totalCarFuel;

  const surplus          = (values.monthlyAllowance || 0) - totalFuel;
  const surplusRs        = surplus * (values.fuelPrice || 0);
  const annualSurplusRs  = surplusRs * 12;
  const utilisation      = (totalFuel / (values.monthlyAllowance || 1)) * 100;
  const barColor         = utilisation > 90 ? "#ff6b6b" : utilisation > 65 ? "#ffd93d" : "#6bcb77";

  const fmtRs = (n) => "₨ " + Math.abs(Math.round(n)).toLocaleString("en-PK");

  const rows = [
    { label: "🏍️ Commute (bike)", sub: `${values.bikeDaysPerWeek}d/wk × ${values.dailyKm}km × 4wks ÷ ${bike}kmpl`, value: commuteBikeFuel, color: "#6bcb77" },
    { label: "🚗 Commute (car)",  sub: `${values.carDaysPerWeek}d/wk × ${values.dailyKm}km × 4wks ÷ ${car}kmpl`,   value: commuteCarFuel,  color: "#ffd93d" },
    { label: "🏍️ Personal (bike)", sub: `${values.personalKmBike}km ÷ ${bike}kmpl`, value: personalBikeFuel, color: "#6bcb77", dimmed: true },
    { label: "🚗 Personal (car)",  sub: `${values.personalKmCar}km ÷ ${car}kmpl`,   value: personalCarFuel,  color: "#ffd93d", dimmed: true },
  ];

  const card = (children, extra = {}) => (
    <div style={{ background: "#0d1117", border: "1px solid #1e293b", borderRadius: 16, padding: 20, ...extra }}>
      {children}
    </div>
  );

  return (
    <div>
      {/* Utilisation bar */}
      {card(<>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 6 }}>
          <div>
            <div style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace", textTransform: "uppercase" }}>Total fuel used</div>
            <div style={{ fontFamily: "monospace", fontSize: 38, fontWeight: 800, color: barColor, lineHeight: 1 }}>
              {totalFuel.toFixed(1)} L
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace", textTransform: "uppercase" }}>Allowance</div>
            <div style={{ fontFamily: "monospace", fontSize: 26, fontWeight: 700, color: "#94a3b8", lineHeight: 1 }}>
              {values.monthlyAllowance} L
            </div>
          </div>
        </div>
        <Gauge value={totalFuel} max={values.monthlyAllowance} color={barColor} />
        <div style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace", marginTop: 6, textAlign: "right" }}>
          {utilisation.toFixed(1)}% of allowance used
        </div>
      </>, { marginBottom: 20 })}

      {/* Breakdown */}
      {card(<>
        <div style={{ fontFamily: "monospace", fontSize: 11, fontWeight: 700, letterSpacing: 2, color: "#64748b", marginBottom: 14, textTransform: "uppercase" }}>Fuel Breakdown</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {rows.map((r) => (
            <div key={r.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", opacity: r.dimmed ? 0.75 : 1 }}>
              <div>
                <div style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 600 }}>{r.label}</div>
                <div style={{ fontSize: 11, color: "#475569", fontFamily: "monospace", marginTop: 2 }}>{r.sub}</div>
              </div>
              <div style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 700, color: r.color, minWidth: 70, textAlign: "right" }}>
                {r.value.toFixed(2)} L
              </div>
            </div>
          ))}
          <div style={{ borderTop: "1px solid #1e293b", paddingTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 700 }}>Total</div>
            <div style={{ fontFamily: "monospace", fontSize: 22, fontWeight: 800, color: "#e2e8f0" }}>{totalFuel.toFixed(2)} L</div>
          </div>
        </div>
      </>, { marginBottom: 20 })}

      {/* Surplus & Annual */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
        <div style={{ background: surplus >= 0 ? "#0a2e1a" : "#2e0a0a", border: `1px solid ${surplus >= 0 ? "#166534" : "#991b1b"}`, borderRadius: 16, padding: 20 }}>
          <div style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace", textTransform: "uppercase", marginBottom: 4 }}>Monthly surplus</div>
          <div style={{ fontFamily: "monospace", fontSize: 28, fontWeight: 800, color: surplus >= 0 ? "#6bcb77" : "#ff6b6b", lineHeight: 1 }}>
            {surplus.toFixed(1)} L
          </div>
          <div style={{ fontSize: 12, color: surplus >= 0 ? "#4ade80" : "#f87171", fontFamily: "monospace", marginTop: 4 }}>
            {fmtRs(surplusRs)} {surplus >= 0 ? "saved" : "over budget"}
          </div>
        </div>
        {card(<>
          <div style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace", textTransform: "uppercase", marginBottom: 4 }}>Annual savings</div>
          <div style={{ fontFamily: "monospace", fontSize: 28, fontWeight: 800, color: "#e94560", lineHeight: 1 }}>
            {fmtRs(annualSurplusRs / 1000).replace("₨ ", "₨ ") + "K"}
          </div>
          <div style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace", marginTop: 4 }}>
            = {fmtRs(annualSurplusRs)}
          </div>
        </>)}
      </div>

      {/* Cost summary */}
      {card(<>
        <div style={{ fontFamily: "monospace", fontSize: 11, fontWeight: 700, letterSpacing: 2, color: "#64748b", marginBottom: 14, textTransform: "uppercase" }}>Cost Summary</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          {[
            { label: "Bike total", val: totalBikeFuel, color: "#6bcb77" },
            { label: "Car total",  val: totalCarFuel,  color: "#ffd93d" },
            { label: "Combined",   val: totalFuel,     color: "#e2e8f0" },
          ].map((item) => (
            <div key={item.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace", textTransform: "uppercase", marginBottom: 4 }}>{item.label}</div>
              <div style={{ fontFamily: "monospace", fontSize: 18, fontWeight: 800, color: item.color }}>{item.val.toFixed(1)} L</div>
              <div style={{ fontSize: 11, color: "#475569", fontFamily: "monospace" }}>
                ₨ {Math.round(item.val * values.fuelPrice).toLocaleString("en-PK")}
              </div>
            </div>
          ))}
        </div>
      </>)}
    </div>
  );
}

/* ── Main Component ── */
export default function FuelCalculator({ onBack }) {
  const [values, setValues]     = useState(() => loadValues());
  const [activeTab, setActiveTab] = useState("commute");

  // Persist on change
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(values)); } catch (_) {}
  }, [values]);

  const handleChange    = (key, val) => setValues((v) => ({ ...v, [key]: val === "" ? "" : val }));
  const handleBlur      = (key) => { const n = parseFloat(values[key]); setValues((v) => ({ ...v, [key]: isNaN(n) ? defaultValues[key] : n })); };
  const handleDayChange = (key, val) => setValues((v) => ({ ...v, [key]: val }));

  const fp = { values, onChange: handleChange, onBlur: handleBlur };
  const totalDays = values.bikeDaysPerWeek + values.carDaysPerWeek;

  return (
    <div style={{ minHeight: "100vh", background: "#060910", color: "#e2e8f0", fontFamily: "'Inter', sans-serif" }}>

      {/* ── Top bar ── */}
      <div style={{
        position: "sticky", top: 0, zIndex: 10,
        background: "#0d1117", borderBottom: "1px solid #1e293b",
        padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={onBack}
            style={{
              background: "transparent", border: "1px solid #2d3748", borderRadius: 8,
              color: "#94a3b8", cursor: "pointer", padding: "6px 10px",
              display: "flex", alignItems: "center", gap: 4, fontSize: 13,
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#e94560"; e.currentTarget.style.color = "#e94560"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#2d3748"; e.currentTarget.style.color = "#94a3b8"; }}
          >
            ← Back
          </button>
          <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: 1, color: "#e2e8f0", fontFamily: "monospace" }}>
            ⛽ Fuel Savings Calculator
          </span>
        </div>
      </div>

      {/* ── Body ── */}
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "28px 20px 60px" }}>

        {/* Title */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 10, letterSpacing: 4, color: "#e94560", fontFamily: "monospace", textTransform: "uppercase", marginBottom: 6 }}>
            Monthly Fuel Planner
          </div>
          <h1 style={{ fontSize: 36, margin: 0, letterSpacing: 2, lineHeight: 1, fontWeight: 800, fontFamily: "monospace" }}>
            FUEL SAVINGS <span style={{ color: "#e94560" }}>CALCULATOR</span>
          </h1>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", background: "#0d1117", borderRadius: 14, padding: 4, marginBottom: 24, gap: 2, border: "1px solid #1e293b" }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1, border: "none", borderRadius: 10, padding: "9px 4px",
                background: activeTab === tab.id ? "#e94560" : "transparent",
                color: activeTab === tab.id ? "#fff" : "#64748b",
                cursor: "pointer", transition: "all 0.2s ease",
                fontFamily: "monospace",
                fontSize: activeTab === tab.id ? 12 : 11,
                fontWeight: activeTab === tab.id ? 700 : 400,
                letterSpacing: activeTab === tab.id ? 1 : 0,
              }}
            >
              <div>{tab.icon}</div>
              <div style={{ marginTop: 2 }}>{tab.label}</div>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ background: "#0d1117", border: "1px solid #1e293b", borderRadius: 16, padding: 24 }}>

          {/* COMMUTE */}
          {activeTab === "commute" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <div>
                <div style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, letterSpacing: 2, color: "#94a3b8", marginBottom: 16, textTransform: "uppercase" }}>
                  Office Days Per Week
                </div>
                <DayPicker label="Days on bike" keyName="bikeDaysPerWeek" max={5} values={values} onChange={handleDayChange} />
                <div style={{ marginTop: 16 }}>
                  <DayPicker label="Days by car" keyName="carDaysPerWeek" max={5} values={values} onChange={handleDayChange} />
                </div>
                {totalDays > 0 && (
                  <div style={{ marginTop: 12, background: "#111827", borderRadius: 8, padding: "8px 12px", fontFamily: "monospace", fontSize: 12, color: "#64748b" }}>
                    {totalDays} office day{totalDays !== 1 ? "s" : ""}/week · {values.bikeDaysPerWeek} bike · {values.carDaysPerWeek} car
                  </div>
                )}
              </div>
              <div style={{ borderTop: "1px solid #1e293b", paddingTop: 20 }}>
                <div style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, letterSpacing: 2, color: "#94a3b8", marginBottom: 16, textTransform: "uppercase" }}>
                  Commute Details
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <Field label="Daily round-trip distance" keyName="dailyKm"       unit="km"   hint="Home → Office → Home" {...fp} />
                  <Field label="Bike fuel efficiency"      keyName="bikeEfficiency" unit="kmpl" {...fp} />
                  <Field label="Car fuel efficiency"       keyName="carEfficiency"  unit="kmpl" {...fp} />
                </div>
              </div>
            </div>
          )}

          {/* PERSONAL */}
          {activeTab === "personal" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, letterSpacing: 2, color: "#94a3b8", textTransform: "uppercase", marginBottom: 4 }}>
                Personal Travel (Monthly)
              </div>
              <div style={{ fontSize: 12, color: "#475569", fontFamily: "monospace", lineHeight: 1.6, background: "#111827", borderRadius: 8, padding: "10px 12px" }}>
                Separate from your office commute — errands, outings, weekends, social trips etc.
              </div>
              <Field label="Kilometres on bike" keyName="personalKmBike" unit="km" hint="Weekends, errands, personal trips on bike" {...fp} />
              <Field label="Kilometres by car"  keyName="personalKmCar"  unit="km" hint="Weekends, errands, personal trips by car"  {...fp} />
            </div>
          )}

          {/* ALLOWANCE */}
          {activeTab === "allowance" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, letterSpacing: 2, color: "#94a3b8", textTransform: "uppercase", marginBottom: 4 }}>
                Fuel Allowance & Pricing
              </div>
              <Field label="Monthly fuel allowance" keyName="monthlyAllowance" unit="L"    hint="Total litres given per month (bike + car combined)" {...fp} />
              <Field label="Fuel price per litre"   keyName="fuelPrice"        unit="₨/L"  hint="Current pump price per litre" {...fp} />
              <div style={{ borderTop: "1px solid #1e293b", paddingTop: 16 }}>
                <div style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace", textTransform: "uppercase", marginBottom: 10 }}>Allowance value</div>
                <div style={{ display: "flex", gap: 12 }}>
                  {[
                    { label: "Monthly", val: (values.monthlyAllowance || 0) * (values.fuelPrice || 0) },
                    { label: "Annual",  val: (values.monthlyAllowance || 0) * (values.fuelPrice || 0) * 12 },
                  ].map(({ label, val }) => (
                    <div key={label} style={{ flex: 1, background: "#111827", borderRadius: 10, padding: "12px 14px" }}>
                      <div style={{ fontSize: 10, color: "#475569", fontFamily: "monospace" }}>{label}</div>
                      <div style={{ fontFamily: "monospace", fontSize: 22, fontWeight: 800, color: label === "Annual" ? "#e94560" : "#6bcb77", marginTop: 2 }}>
                        ₨ {Math.round(val).toLocaleString("en-PK")}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SUMMARY */}
          {activeTab === "summary" && <SummaryView values={values} />}
        </div>

        {/* Next button */}
        {activeTab !== "summary" && (
          <button
            onClick={() => { const idx = TABS.findIndex((t) => t.id === activeTab); setActiveTab(TABS[idx + 1].id); }}
            style={{
              marginTop: 16, width: "100%", padding: "13px 0",
              background: "#e94560", border: "none", borderRadius: 12,
              color: "#fff", fontFamily: "monospace", fontSize: 14,
              fontWeight: 700, letterSpacing: 2, cursor: "pointer",
              transition: "opacity 0.2s",
            }}
            onMouseEnter={(e) => e.target.style.opacity = 0.85}
            onMouseLeave={(e) => e.target.style.opacity = 1}
          >
            NEXT →
          </button>
        )}

        <div style={{ textAlign: "center", marginTop: 16, fontSize: 10, color: "#1f2937", fontFamily: "monospace" }}>
          Calculated on 4-week month · Personal travel is independent of commute
        </div>
      </div>
    </div>
  );
}
