import { useFinanceNavigate as useNavigate } from "../pages/Dashboard/FinanceDashboard/financeDashboard1";

import { motion } from "framer-motion";
import { FaArrowRight } from "react-icons/fa";
import { LuArrowRight } from "react-icons/lu";

const Card = ({
  title,
  description,
  icon,
  bgcolor,
  fontColor,
  fontFamily,
  titleColor,
  fullHeight,
  route,
  navigationState,
  hoverScale = 1.03,
  accentColor = "#1E3D73",
  iconBackgroundColor,
  modernDesign = false,
  descriptionColor = "#64748b",
  titleFontSize,
}) => {
  const navigate = useNavigate();

  const cardVariants = {
    rest: { scale: 1 },
    hover: {
      scale: hoverScale,
      transition: { duration: 0.2, ease: "easeOut" },
    },
  };

  if (modernDesign) {
    return (
      <motion.div
        variants={cardVariants}
        initial="rest"
        whileHover="hover"
        onClick={() => navigate(route, { state: navigationState })}
        className={`group relative flex w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[0.9rem] border border-slate-200 bg-white px-5 py-[1.375rem] text-center shadow-[0_4px_12px_rgba(15,23,42,0.08)] transition-shadow duration-300 hover:shadow-[0_10px_24px_rgba(15,23,42,0.14)] min-[1800px]:rounded-2xl min-[1800px]:px-6 min-[1800px]:py-7 ${
          fullHeight
            ? "h-[12rem] min-[1800px]:h-60"
            : "min-h-36 min-[1800px]:min-h-44"
        }`}
        style={{
          backgroundColor: bgcolor || "#ffffff",
          color: fontColor || "#111111",
          fontFamily: fontFamily || "'Poppins', sans-serif",
          borderTop: `5px solid ${accentColor}`,
        }}
      >
        {icon && (
          <div
            className="mb-[0.8125rem] flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-[1.2rem] text-2xl transition-transform duration-300 group-hover:scale-105 min-[1800px]:mb-4 min-[1800px]:h-16 min-[1800px]:w-16 min-[1800px]:rounded-3xl min-[1800px]:text-3xl"
            style={{
              color: accentColor,
              backgroundColor: iconBackgroundColor || `${accentColor}14`,
            }}
          >
            {icon}
          </div>
        )}

        <h3
          className="max-w-full break-words whitespace-normal text-[1.1875rem] font-bold leading-snug min-[1800px]:text-title"
          style={{
            color: titleColor || accentColor,
            fontSize: titleFontSize,
          }}
        >
          {title}
        </h3>

        {description && (
          <p
            className="mt-1.5 max-w-[90%] normal-case text-xs font-pregular leading-relaxed min-[1800px]:mt-2 min-[1800px]:text-content"
            style={{ color: descriptionColor }}
          >
            {description}
          </p>
        )}

        <motion.span
          className="absolute bottom-[0.9rem] right-[0.9rem] text-[1.2rem] text-slate-400 transition-colors duration-300 group-hover:text-[var(--card-accent)] min-[1800px]:bottom-5 min-[1800px]:right-5 min-[1800px]:text-2xl"
          style={{ "--card-accent": accentColor }}
          whileHover={{ x: 4 }}
          transition={{ type: "spring", stiffness: 300 }}
          aria-hidden="true"
        >
          <LuArrowRight />
        </motion.span>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={cardVariants}
      initial="rest"
      whileHover="hover"
      onClick={() => navigate(route, { state: navigationState })}
      className={`group flex items-center justify-center relative w-full p-6 ${
        fullHeight ? "h-60" : ""
      } bg-white rounded-2xl shadow-md hover:border-[0.2px] hover:border-primary hover:shadow-xl cursor-pointer flex flex-col items-center text-center transition-all`}
      style={{
        backgroundColor: bgcolor || "#ffffff",
        color: fontColor || "#111111",
        fontFamily: fontFamily || "'Poppins', sans-serif",
      }}
    >
      <motion.span
        className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        whileHover={{ x: 4 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <FaArrowRight size={14} />
      </motion.span>

      {icon && (
        <div className="w-16 h-16 flex items-center justify-center rounded-full bg-gray-100 mb-4 text-3xl group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
      )}

      <h3
        className={`${
          !icon ? "text-title" : "text-base"
        } font-bold whitespace-nowrap`}
        style={{ color: titleColor || "inherit" }}
      >
        {title}
      </h3>
    </motion.div>
  );
};

export default Card;
