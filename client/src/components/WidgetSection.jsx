import React from "react";
import { TableHeaderBorderContext } from "./TableHeaderBorderContext";
import PrimaryButton from "./PrimaryButton";
import { Chip } from "@mui/material";
import { FaArrowTrendUp } from "react-icons/fa6";
import { FaArrowTrendDown } from "react-icons/fa6";

const WidgetSection = ({
  layout = 1,
  children,
  className = "",
  title,
  titleClassName = "",
  titleStyle,
  headerStyle,
  bodyStyle,
  containerStyle,
  titleData,
  height,
  titleDataColor,
  padding,
  border,
  button=false,
  buttonTitle,
  handleClick,
  titleFont,
  TitleAmount,
  TitleAmountGreen,
  TitleAmountRed,
  TitleAmountTotal,
  greenTitle,
  redTitle,
  totalTitle,
  titleLabel,
  fun,
  normalCase,
  summaryChipVariant,
  summaryChipsClassName = "",
  greenChipClassName,
  additionalSummaryChips = [],
  trailingSummaryChips = [],
  headerRightContent,
  headerContentClassName = "",
  headerCenterContent,
  headerCenterContentInline = false,
  gridGap = "gap-4",
  borderColor,
  bodyBorderColor,
  autoHeight = false,
  fillHeight = false,
  flushBody = false,
}) => {
  const inheritedTitleBorder = React.useContext(TableHeaderBorderContext);
  // Custom-colour headers use the body's top border as their divider.
  const hasBorderedTitle = title ? !borderColor || Boolean(border) : inheritedTitleBorder;
  const visibleChildren = React.Children.toArray(children).filter(Boolean);
  // Tailwind grid classes for different layouts
  const gridClasses = {
    1: "grid-cols-1 sm:grid-cols-1 md:grid-cols-1 lg:grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 ",
    5: "grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-5",
    6: "grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-6",
  };

  const effectiveLayout = Math.max(
    1,
    Math.min(layout, visibleChildren.length || 1)
  );

  const useTicketSummaryChipStyle = summaryChipVariant === "ticket";
  const useBudgetSummaryChipStyle = summaryChipVariant === "budget";
  const totalChipClasses = useTicketSummaryChipStyle
    ? "flex gap-1 justify-center items-center uppercase bg-[#dbe4ff] text-sm text-[#274784] font-pmedium px-3 py-1.5 rounded-lg border border-[#aec6fb]"
    : useBudgetSummaryChipStyle
    ? "flex gap-1 justify-center items-center uppercase bg-[#e5e7eb] text-sm text-[#4b5563] font-pmedium px-3 py-1.5 rounded-lg border border-[#cbd5e1]"
    : "flex gap-2 justify-center items-center uppercase bg-[#dbe4ff] p-2 rounded-lg";
  const greenChipClasses = useTicketSummaryChipStyle
    ? "flex gap-1 justify-center items-center uppercase bg-[#d8f0df] text-sm text-[#16784d] font-pmedium px-3 py-1.5 rounded-lg border border-[#a9ddba]"
    : useBudgetSummaryChipStyle
    ? "flex gap-1 justify-center items-center uppercase bg-[#d8f0df] text-sm text-[#16784d] font-pmedium px-3 py-1.5 rounded-lg border border-[#a9ddba]"
    : "flex gap-2 justify-center items-center uppercase bg-[#54c4a657] p-2 rounded-lg";
  const redChipClasses = useTicketSummaryChipStyle
    ? "flex gap-1 justify-center items-center uppercase bg-[#fce8e3] text-sm text-[#d96b4f] font-pmedium px-3 py-1.5 rounded-lg border border-[#f3b7a8]"
    : useBudgetSummaryChipStyle
    ? "flex gap-1 justify-center items-center uppercase bg-[#fce8e3] text-sm text-[#d96b4f] font-pmedium px-3 py-1.5 rounded-lg border border-[#f3b7a8]"
    : "flex gap-2 justify-center items-center uppercase bg-[#fc5e4640] p-2 rounded-lg";


  return (
    <div
      style={containerStyle}
      className={`py-0 motion-preset-slide-up-sm ${className} ${fillHeight ? "flex h-full min-h-0 flex-col" : ""} ${height ? height : ""}`}>
      {title && (
        <div
          style={
            borderColor || headerStyle
              ? {
                  ...(borderColor ? {
                  borderWidth: "2px",
                  borderStyle: "solid",
                  borderColor,
                  borderBottomWidth: "0px",
                  boxShadow: "none",
                  outline: "none",
                  } : {}),
                  ...headerStyle,
                }
              : undefined
          }
          className={`relative p-4 flex w-full justify-between items-center rounded-t-xl ${
            borderColor ? "" : "border-default border-[#7D7D7E]"
          } ${
            normalCase ? "" : "uppercase"
          }`}>
          <div
            className={`flex min-w-0 max-w-full flex-col md:flex-col lg:flex-row w-full gap-4 items-center justify-between ${headerContentClassName} ${
              headerCenterContentInline ? "lg:flex-wrap" : ""
            }`}>
            <div className="flex min-w-0 max-w-full flex-col lg:flex-row justify-start lg:justify-start items-center gap-2">
              <span
                style={titleStyle}
                className={`${
                  titleFont
                    ? "text-mobileTitle lg:text-subtitle text-primary text-center w-full"
                    : "text-mobileTitle lg:text-widgetTitle text-primary font-pmedium text-center"
                } ${titleClassName}`}>
                {title}
              </span>

              {titleLabel ? (
                <span className="text-mobileTitle lg:text-widgetTitle text-primary font-pmedium">
                  {titleLabel}
                </span>
              ) : (
                ""
              )}
            </div>

            {titleData && (
              <span>
                {" "}
                :{" "}
                <span
                  style={{ color: titleDataColor }}
                  className="font-pbold text-title">
                  {titleData}
                </span>
              </span>
            )}
            {headerCenterContent && (
              <div
                className={
                  headerCenterContentInline
                    ? "flex-shrink-0"
                    : "lg:absolute lg:left-1/2 lg:-translate-x-1/2"
                }>
                {headerCenterContent}
              </div>
            )}
            <div className="flex min-w-0 max-w-full flex-col items-end gap-2">
              {headerRightContent ? (
                <div className="flex min-w-0 max-w-full flex-wrap items-center justify-end gap-2">
                  {headerRightContent}
                </div>
              ) : (
                <>
                  {TitleAmount ? (
                    <span
                      className={`${
                        titleFont
                          ? "text-subtitle text-primary "
                          : "text-widgetTitle text-primary font-pmedium"
                      }`}>
                      {TitleAmount}{" "}
                    </span>
                  ) : null}
                  <div
                    className={`flex gap-2 flex-wrap justify-end ${summaryChipsClassName}`}
                  >
                    {additionalSummaryChips.map((chip) => (
                      <span
                        key={chip.title}
                        className="text-body text-slate-800 font-pmedium"
                      >
                        <div className={totalChipClasses} style={chip.style}>
                          <div>{chip.title} : </div>
                          <div>{chip.value}</div>
                        </div>
                      </span>
                    ))}
                    {TitleAmountTotal !== undefined &&
                      TitleAmountTotal !== null && (
                        <span
                          className={`${
                            titleFont
                              ? "text-subtitle text-slate-800"
                              : "text-body text-slate-800 font-pmedium"
                          }`}>
                          <div className={totalChipClasses}>
                            {totalTitle && <div>{totalTitle} : </div>}
                            <div>{TitleAmountTotal}</div>
                          </div>
                        </span>
                      )}
                    {TitleAmountGreen !== undefined &&
                      TitleAmountGreen !== null && (
                        <span
                          className={`${
                            titleFont
                              ? "text-subtitle text-green-800"
                              : "text-body text-green-800 font-pmedium"
                          }`}>
                          <div className={greenChipClassName || greenChipClasses}>
                            {/* <FaArrowTrendUp /> */}
                            {greenTitle && <div>{greenTitle} : </div>}
                            <div>{TitleAmountGreen}</div>
                          </div>
                        </span>
                      )}

                    {TitleAmountRed !== undefined && TitleAmountRed !== null && (
                      <span
                        className={`${
                          titleFont
                            ? "text-subtitle text-red-800"
                            : "text-body text-red-800 font-pmedium"
                        }`}>
                        <div className={redChipClasses}>
                            {/* <FaArrowTrendDown /> */}
                            {redTitle && <div>{redTitle} : </div>}

                          <div>{TitleAmountRed}</div>
                        </div>
                      </span>
                    )}
                    {trailingSummaryChips.map((chip) => (
                      <span
                        key={chip.title}
                        className="text-body font-pmedium"
                      >
                        <div
                          className={
                            chip.className ||
                            (chip.variant === "green"
                              ? greenChipClasses
                              : chip.variant === "red"
                                ? redChipClasses
                                : totalChipClasses)
                          }
                          style={chip.style}
                        >
                          <div>{chip.title} : </div>
                          <div>{chip.value}</div>
                        </div>
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
          {button && (
            <PrimaryButton title={buttonTitle} handleSubmit={handleClick} />
          )}
        </div>
      )}
      <div
        style={
          border
            ? {
                border: `2px solid ${
                  bodyBorderColor || borderColor || "#d1d5db"
                }`,
                borderTop: borderColor
                  ? `2px solid ${borderColor}`
                  : "none",
                boxShadow: "none",
                outline: "none",
                ...bodyStyle,
              }
            : {}
        }
        className={`${fillHeight ? "min-h-0 flex-1" : autoHeight ? "" : "h-full"} ${flushBody ? "overflow-hidden" : ""} rounded-b-xl`}>
        <div
          style={{ padding: padding || flushBody ? "0" : "1rem" }}
          // className={`w-full grid gap-4 ${gridClasses[layout]} h-full py-4`}>
          // {React.Children.map(children, (child) => (
          //   <div>{child}</div>
         
           className={`w-full grid ${gridGap} ${gridClasses[effectiveLayout]} ${fillHeight || !autoHeight ? "h-full" : ""} ${flushBody ? "py-0" : "py-4"}`}>
          <TableHeaderBorderContext.Provider value={hasBorderedTitle}>
            {visibleChildren.map((child, index) => (
              <div key={index}>{child}</div>
            ))}
          </TableHeaderBorderContext.Provider>
        </div>
      </div>
    </div>
  );
};

export default WidgetSection;
