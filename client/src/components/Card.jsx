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
        className={`group relative flex w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white px-6 py-7 text-center shadow-[0_4px_12px_rgba(15,23,42,0.08)] transition-shadow duration-300 hover:shadow-[0_10px_24px_rgba(15,23,42,0.14)] ${
          fullHeight ? "h-60" : "min-h-44"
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
            className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl text-3xl transition-transform duration-300 group-hover:scale-105"
            style={{
              color: accentColor,
              backgroundColor: iconBackgroundColor || `${accentColor}14`,
            }}
          >
            {icon}
          </div>
        )}

        <h3
          className="text-title font-bold whitespace-nowrap"
          style={{
            color: titleColor || accentColor,
            fontSize: titleFontSize,
          }}
        >
          {title}
        </h3>

        {description && (
          <p
            className="mt-2 max-w-[90%] normal-case text-content font-pregular leading-relaxed"
            style={{ color: descriptionColor }}
          >
            {description}
          </p>
        )}

        <motion.span
          className="absolute bottom-5 right-5 text-2xl text-slate-400 transition-colors duration-300 group-hover:text-[var(--card-accent)]"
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
