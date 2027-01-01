// Look of the new dashboards. Change a colour or size here and every page that
// uses components/dashboard/* picks it up. The older dashboards do not use this file.

export const FONT_FAMILY = "Poppins-Regular, Arial, sans-serif";
export const FONT_FAMILY_BOLD = "Poppins-SemiBold, Arial, sans-serif";

export const COLORS = {
  navy: "#1E3D73",
  red: "#E64B4B",
  muted: "#58709A",
  grid: "#e9eef6",
  actual: "#a5ddb8",
  projected: "#c9c9c9",
};

export const PIE_COLORS = [
  "#1e3d73",
  "#2c7ff9",
  "#f6b801",
  "#7c4dcd",
  "#20bfa9",
  "#b32318",
];

export const ICON_TONES = {
  green: "bg-[#eafbf3] text-[#12a573]",
  blue: "bg-[#eaf4ff] text-[#1d7ed0]",
  red: "bg-[#fef1f1] text-[#f04a4a]",
  purple: "bg-[#f3efff] text-[#7c4ddb]",
  amber: "bg-[#fff6e5] text-[#d98a0b]",
};

export const VALUE_TONES = {
  navy: "text-[#1E3D73]",
  green: "text-[#12a573]",
  red: "text-[#f04a4a]",
  purple: "text-[#7c4ddb]",
  amber: "text-[#c57a06]",
};

// Hover effects: KPI cards lift with a soft glow, large sections only glow.
export const CARD_HOVER =
  "transition duration-[180ms] ease-[ease] hover:-translate-y-0.5 hover:border-[#d8e5f7] hover:shadow-[0_10px_22px_rgba(30,61,115,0.10)] motion-reduce:transition-none motion-reduce:hover:translate-y-0";
export const CARD_HOVER_STATIC =
  "transition duration-[180ms] ease-[ease] hover:border-[#d8e5f7] hover:shadow-[0_10px_22px_rgba(30,61,115,0.10)] motion-reduce:transition-none";
export const SECTION_HOVER =
  "transition-shadow duration-[180ms] ease-[ease] hover:shadow-[0_6px_16px_rgba(30,61,115,0.08)]";

export const CHIP_TONES = {
  blue: "border-[#aec6fb] bg-[#dbe4ff] text-[#274784]",
  green: "border-[#a9ddba] bg-[#d8f0df] text-[#16784d]",
  amber: "border-[#f3d08a] bg-[#fff1d6] text-[#9a6200]",
  orange: "border-[#f3b7a8] bg-[#fce8e3] text-[#d96b4f]",
  red: "border-[#f4b4b4] bg-[#fde2e2] text-[#b42318]",
  grey: "border-[#d7e0ee] bg-[#eef3fb] text-[#1E3D73]",
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

// Charts animate once, when they first appear. Later data changes are instant.
export const chartAnimations = (speed) => ({
  enabled: !prefersReducedMotion(),
  speed,
  animateGradually: { enabled: true, delay: 50 },
  dynamicAnimation: { enabled: false },
});
