import { useState, useEffect, useRef } from "react";
import { Box, IconButton, Typography, Chip, Card, CardContent, Collapse } from "@mui/material";
import { ArrowBack, ExpandMore, ExpandLess } from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";
import PLAN from "../data/trainingPlan.json";

const FOREST = "#1F3A2E";
const MOSS = "#4A6B52";
const RUST = "#B8543F";
const GOLD = "#C89B3C";
const BONE = "#F4F0E8";
const RACE_DATE = new Date("2027-01-24");

const TYPE_COLOR = {
  strength: FOREST,
  run: RUST,
  sport: GOLD,
  mobility: MOSS,
  rest: "#6B7280",
  race: GOLD,
};

const TYPE_LABEL = {
  strength: "Strength",
  run: "Run",
  sport: "Sport",
  mobility: "Mobility",
  rest: "Rest",
  race: "RACE",
};

const PHASES = (() => {
  const map = {};
  for (const w of PLAN.weeks) {
    const p = w.phase;
    if (!map[p]) map[p] = { name: p, subtitle: w.phase_subtitle, num: w.phase_num, first: w.week, last: w.week };
    else map[p].last = w.week;
  }
  return Object.values(map).sort((a, b) => a.num - b.num);
})();

const PRINCIPLES = [
  ["Sleep is the adaptation", "8 hours is the training session you can't skip"],
  ["Cutback weeks are not optional", "Every fourth week, volume drops"],
  ["Earn your kilometres", "Do not skip phases"],
  ["Three sessions beats five sometimes", "Consistency over intensity"],
  ["Hydration is not optional", "Start every session pre-hydrated"],
  ["Warm up is the session", "The first 10 minutes are not optional"],
  ["Progress is not linear", "Bad weeks happen; the trend is what matters"],
];

function daysToRace() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((RACE_DATE - today) / 86400000);
}

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

function findTodayWeek() {
  const iso = todayISO();
  for (const w of PLAN.weeks) {
    if (w.days.some((d) => d.iso === iso)) return w.week;
  }
  return null;
}

function findTodayDay() {
  const iso = todayISO();
  for (const w of PLAN.weeks) {
    const d = w.days.find((day) => day.iso === iso);
    if (d) return { day: d, week: w };
  }
  return null;
}

function DayCard({ day, isToday, isPast, expanded, onToggle }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isRace = day.type === "race";
  const borderColor = TYPE_COLOR[day.type] || "#6B7280";

  const bg = isRace
    ? FOREST
    : isDark
    ? theme.palette.background.paper
    : BONE;

  const textColor = isRace ? BONE : "inherit";

  return (
    <Card
      onClick={day.details?.length ? onToggle : undefined}
      sx={{
        borderLeft: `4px solid ${borderColor}`,
        opacity: isPast && !isToday ? 0.5 : 1,
        cursor: day.details?.length ? "pointer" : "default",
        background: bg,
        color: textColor,
        transition: "opacity 0.2s",
        "&:hover": day.details?.length ? { boxShadow: 4 } : {},
      }}
    >
      <CardContent sx={{ p: "12px !important" }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 0.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: isRace ? BONE : "text.secondary", minWidth: 28 }}>
              {day.name.toUpperCase()}
            </Typography>
            <Typography variant="caption" sx={{ color: isRace ? "#c8b99a" : "text.secondary" }}>
              {day.date}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
            {isToday && (
              <Chip label="TODAY" size="small" sx={{ bgcolor: RUST, color: "#fff", height: 18, fontSize: 10, fontWeight: 700 }} />
            )}
            <Chip
              label={TYPE_LABEL[day.type] || day.type}
              size="small"
              sx={{
                bgcolor: borderColor,
                color: "#fff",
                height: 18,
                fontSize: 10,
                fontWeight: 600,
              }}
            />
          </Box>
        </Box>

        <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.25, color: isRace ? BONE : "text.primary", fontSize: 13 }}>
          {day.title}
        </Typography>
        <Typography variant="caption" sx={{ color: isRace ? "#c8b99a" : "text.secondary" }}>
          {day.duration}
        </Typography>

        {day.details?.length > 0 && (
          <>
            <Box sx={{ display: "flex", alignItems: "center", mt: 0.5, color: isRace ? "#c8b99a" : MOSS }}>
              <Typography variant="caption" sx={{ fontSize: 11 }}>Details</Typography>
              {expanded ? <ExpandLess sx={{ fontSize: 14 }} /> : <ExpandMore sx={{ fontSize: 14 }} />}
            </Box>
            <Collapse in={expanded}>
              <Box component="ul" sx={{ m: 0, pl: 2, mt: 0.5 }}>
                {day.details.map((d, i) => (
                  <Box component="li" key={i} sx={{ mb: 0.25 }}>
                    <Typography variant="caption" sx={{ color: isRace ? "#c8b99a" : "text.secondary", fontSize: 11 }}>
                      {d}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Collapse>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function WeekView({ week, todayISO: iso }) {
  const [expandedDays, setExpandedDays] = useState(new Set());

  const toggle = (i) => {
    setExpandedDays((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <Box>
      <Box sx={{ mb: 1.5, display: "flex", alignItems: "baseline", gap: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>Week {week.week}</Typography>
        <Chip label={week.phase} size="small" sx={{ bgcolor: MOSS, color: "#fff" }} />
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          {week.start_date} – {week.end_date}
        </Typography>
      </Box>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" }, gap: 1 }}>
        {week.days.map((day, i) => {
          const dayDate = new Date(day.iso);
          dayDate.setHours(0, 0, 0, 0);
          return (
            <DayCard
              key={i}
              day={day}
              isToday={day.iso === iso}
              isPast={dayDate < today}
              expanded={expandedDays.has(i)}
              onToggle={() => toggle(i)}
            />
          );
        })}
      </Box>
    </Box>
  );
}

const TrainingPlan = ({ onBack }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const iso = todayISO();
  const todayWeekNum = findTodayWeek();
  const todayInfo = findTodayDay();
  const [selectedWeek, setSelectedWeek] = useState(todayWeekNum || 1);
  const [showPrinciples, setShowPrinciples] = useState(false);
  const pillRefs = useRef({});
  const pillContainerRef = useRef(null);

  useEffect(() => {
    const ref = pillRefs.current[selectedWeek];
    if (ref && pillContainerRef.current) {
      ref.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [selectedWeek]);

  const selectedWeekData = PLAN.weeks.find((w) => w.week === selectedWeek);
  const days = daysToRace();

  const planStart = PLAN.weeks[0].days[0].iso;
  const beforePlan = iso < planStart;
  const afterPlan = iso > "2027-01-24";

  const bg = isDark ? theme.palette.background.default : BONE;
  const paperBg = isDark ? theme.palette.background.paper : "#fff";

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: bg, pb: 4 }}>
      {/* Sticky top bar */}
      <Box sx={{
        position: "sticky", top: 0, zIndex: 100,
        bgcolor: "background.paper",
        borderBottom: "1px solid",
        borderColor: "divider",
        display: "flex", alignItems: "center", gap: 1,
        px: 1.5, py: 1,
      }}>
        <IconButton onClick={onBack} size="small">
          <ArrowBack />
        </IconButton>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, flex: 1 }}>🏃 Training Plan</Typography>
        <Chip
          label={`${days} days to race`}
          size="small"
          sx={{ bgcolor: FOREST, color: BONE, fontWeight: 600, fontSize: 12 }}
        />
      </Box>

      <Box sx={{ maxWidth: 900, mx: "auto", px: { xs: 1.5, sm: 2 }, pt: 2 }}>
        {/* Hero card */}
        <Card sx={{ mb: 2, bgcolor: paperBg, overflow: "hidden" }}>
          <CardContent sx={{ p: "20px !important" }}>
            <Typography
              variant="h4"
              sx={{ fontFamily: "Georgia, serif", fontWeight: 700, color: FOREST, mb: 2, lineHeight: 1.2 }}
            >
              The Road to Islamabad
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, mb: 2 }}>
              {[
                ["Discipline", "10 Kilometre"],
                ["Total Weeks", "36"],
                ["Sessions/Week", "5"],
                ["Goal", "Just Finish"],
              ].map(([label, value]) => (
                <Box key={label} sx={{ bgcolor: isDark ? "rgba(255,255,255,0.05)" : "#f0ede4", borderRadius: 1, p: 1 }}>
                  <Typography variant="caption" sx={{ color: "text.secondary", display: "block", fontSize: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>
                    {label}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: FOREST }}>
                    {value}
                  </Typography>
                </Box>
              ))}
            </Box>
            <Box sx={{ bgcolor: FOREST, borderRadius: 1, p: 1.5, textAlign: "center" }}>
              <Typography variant="body2" sx={{ color: BONE, fontWeight: 600 }}>
                {days > 0 ? `${days} days remaining` : "Race day!"} · Sunday, 24 January 2027
              </Typography>
            </Box>
          </CardContent>
        </Card>

        {/* Today's workout card */}
        <Card sx={{ mb: 2, bgcolor: paperBg }}>
          <CardContent sx={{ p: "16px !important" }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: MOSS }}>
              TODAY
            </Typography>
            {beforePlan && (
              <Box>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  Plan begins May 18, 2026 ·{" "}
                  {Math.ceil((new Date(planStart) - new Date()) / 86400000)} days until first session
                </Typography>
              </Box>
            )}
            {afterPlan && (
              <Box sx={{ bgcolor: FOREST, borderRadius: 1, p: 1.5 }}>
                <Typography variant="body1" sx={{ color: BONE, fontWeight: 700, textAlign: "center" }}>
                  🎉 Race complete — congratulations!
                </Typography>
              </Box>
            )}
            {!beforePlan && !afterPlan && todayInfo && (
              <Box>
                <Box sx={{ display: "flex", gap: 1, mb: 1, flexWrap: "wrap" }}>
                  <Chip label={todayInfo.week.phase} size="small" sx={{ bgcolor: MOSS, color: "#fff" }} />
                  <Chip
                    label={TYPE_LABEL[todayInfo.day.type] || todayInfo.day.type}
                    size="small"
                    sx={{ bgcolor: TYPE_COLOR[todayInfo.day.type], color: "#fff" }}
                  />
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {todayInfo.day.title}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
                  {todayInfo.day.duration}
                </Typography>
                {todayWeekNum !== selectedWeek && (
                  <Chip
                    label="Jump to this week"
                    onClick={() => setSelectedWeek(todayWeekNum)}
                    size="small"
                    sx={{ bgcolor: RUST, color: "#fff", cursor: "pointer", fontWeight: 600 }}
                  />
                )}
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Phases overview */}
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: "text.secondary", textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5 }}>
          Phases
        </Typography>
        <Box sx={{ display: "flex", gap: 1, overflowX: "auto", pb: 1, mb: 2 }}>
          {PHASES.map((p) => (
            <Card
              key={p.name}
              onClick={() => setSelectedWeek(p.first)}
              sx={{
                minWidth: 140, cursor: "pointer", bgcolor: paperBg,
                border: "1px solid",
                borderColor: selectedWeek >= p.first && selectedWeek <= p.last ? MOSS : "divider",
                flexShrink: 0,
              }}
            >
              <CardContent sx={{ p: "12px !important" }}>
                <Typography sx={{ fontSize: 22, fontStyle: "italic", fontWeight: 700, color: MOSS, lineHeight: 1 }}>
                  {p.num}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: FOREST }}>{p.name}</Typography>
                <Typography variant="caption" sx={{ color: "text.secondary", display: "block", mb: 0.5 }}>
                  {p.subtitle}
                </Typography>
                <Typography variant="caption" sx={{ color: MOSS, fontWeight: 600 }}>
                  W{p.first}–W{p.last} · {p.last - p.first + 1}wk
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* Week navigator */}
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: "text.secondary", textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5 }}>
          Weeks
        </Typography>
        <Box
          ref={pillContainerRef}
          sx={{ display: "flex", overflowX: "auto", gap: 0.75, pb: 1, mb: 2, "&::-webkit-scrollbar": { height: 4 } }}
        >
          {PLAN.weeks.map((w) => {
            const isActive = w.week === selectedWeek;
            const isCurrentWeek = w.week === todayWeekNum;
            return (
              <Box
                key={w.week}
                ref={(el) => (pillRefs.current[w.week] = el)}
                onClick={() => setSelectedWeek(w.week)}
                sx={{
                  display: "flex", flexDirection: "column", alignItems: "center",
                  cursor: "pointer", flexShrink: 0,
                }}
              >
                <Box sx={{
                  px: 1.25, py: 0.5, borderRadius: 2,
                  bgcolor: isActive ? RUST : isCurrentWeek ? `${RUST}30` : paperBg,
                  color: isActive ? "#fff" : "text.primary",
                  border: "1px solid",
                  borderColor: isActive ? RUST : isCurrentWeek ? RUST : "divider",
                  fontWeight: isActive ? 700 : 400,
                  fontSize: 13,
                  transition: "all 0.15s",
                  minWidth: 38,
                  textAlign: "center",
                }}>
                  W{w.week}
                </Box>
                <Typography variant="caption" sx={{ fontSize: 9, color: "text.secondary", mt: 0.25 }}>
                  {w.phase.slice(0, 3)}
                </Typography>
              </Box>
            );
          })}
        </Box>

        {/* Selected week day grid */}
        {selectedWeekData && <WeekView week={selectedWeekData} todayISO={iso} />}

        {/* Principles */}
        <Box sx={{ mt: 3 }}>
          <Box
            onClick={() => setShowPrinciples((v) => !v)}
            sx={{ display: "flex", alignItems: "center", gap: 1, cursor: "pointer", mb: 1 }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "text.secondary", textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5 }}>
              Training Principles
            </Typography>
            {showPrinciples ? <ExpandLess sx={{ fontSize: 16, color: "text.secondary" }} /> : <ExpandMore sx={{ fontSize: 16, color: "text.secondary" }} />}
          </Box>
          <Collapse in={showPrinciples}>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1 }}>
              {PRINCIPLES.map(([title, body], i) => (
                <Card key={i} sx={{ bgcolor: paperBg }}>
                  <CardContent sx={{ p: "12px !important" }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: FOREST, mb: 0.25 }}>
                      "{title}"
                    </Typography>
                    <Typography variant="caption" sx={{ color: "text.secondary" }}>{body}</Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Collapse>
        </Box>
      </Box>
    </Box>
  );
};

export default TrainingPlan;
