import React, { useEffect, useState } from "react";
import WidgetSection from "../WidgetSection";
import BarGraph from "./BarGraph";
import SecondaryButton from "../SecondaryButton";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";

const YearlyGraph = ({
  options,
  data,
  dataPoint,
  title,
  titleAmount,
  chartId,
  TitleAmountGreen,
  TitleAmountRed,
  TitleAmountTotal,
  headerRightContent,
  
   greenTitle,
  redTitle,
  totalTitle,
  summaryChipVariant,
  summaryChipsClassName = "",
  responsiveResize = false,
  headerCenterContent,
  headerCenterContentInline = false,
  chartTopContent,
  secondParam = false,
  chartHeight,
  sectionHeight = "",
  
  currentYear,
  onYearChange,
  refreshOnDataChange = false,
  navigationLabel = "",
  navigationDisplayValue = "",
  onPreviousNavigation,
  onNextNavigation,
  rawData = false,
  hideYearNavigation = false,
  categories,
  dateKey, // 👈 New prop
  minFiscalYear,
  sectionBorderColor,
  sectionBodyBorderColor,
  headerStyle,
  bodyStyle,
  containerStyle,
  titleClassName = "",
  uniformNavigationButtons = false,
}) => {
   const yearKey = dataPoint === "name" ? "name" : "group";
  const currentDate = new Date();
  const currentFYStartYear =
    currentDate.getMonth() >= 3
      ? currentDate.getFullYear()
      : currentDate.getFullYear() - 1;
  const getFYLabel = (startYear) =>
    `FY ${startYear}-${String(startYear + 1).slice(-2)}`;

  const getYearIndexFromDate = (dateInput) => {
    const date = new Date(dateInput);
    const month = date.getMonth(); // 0 = Jan
    const year = date.getFullYear();

    const fyStartYear = month >= 3 ? year : year - 1;
    return fyStartYear;
  };

  const getStartYearFromFiscalYear = (fiscalYear) => {
    if (typeof fiscalYear === "number") return fiscalYear;

    const parsedYear = Number(String(fiscalYear || "").match(/\d{4}/)?.[0]);
    return parsedYear || null;
  };


  const [selectedYearStart, setSelectedYearStart] = useState(() => {
     const currentYearStart = getStartYearFromFiscalYear(currentYear);
    if (currentYearStart) return currentYearStart;
    
    if (dateKey && data?.length > 0) {
      const dateValue = data[0]?.[dateKey];
      if (dateValue) return getYearIndexFromDate(dateValue);
    }
    return currentFYStartYear;
  });
  const selectedYear = getFYLabel(selectedYearStart);

  useEffect(() => {
    if (!rawData && !dateKey && onYearChange) {
      onYearChange(selectedYear);
    }
  }, [selectedYear, onYearChange, dateKey, rawData]);

  const buildYearCategories = (fy) => {
    const startYear = Number(String(fy).match(/\d{4}/)?.[0]);
    if (!startYear) return [];
    const months = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
    return months.map((month, index) => {
      const year = index < 9 ? startYear : startYear + 1;
      return `${month}-${String(year).slice(-2)}`;
    });

  };

  let filteredData;
  if (rawData) {
    filteredData = data || [];
  } else if (dataPoint === "name") {
    filteredData = data.filter((item) => item.name === selectedYear);
  } else {
    filteredData = data.filter(
      (item) =>
        String(item.group || "").includes(String(selectedYearStart)),
    );
  }

  if (!rawData && filteredData.length === 0 && dataPoint !== "name") {
    const uniqueSeriesNames = [...new Set((data || []).map((item) => item?.name).filter(Boolean))];
    filteredData = uniqueSeriesNames.map((seriesName) => ({
      name: seriesName,
      group: selectedYear,
      data: Array(12).fill(0),
    }));
  }


  const updatedOptions = {
    ...options,
    chart: {
      ...options.chart,
      zoom: {
        enabled: false,
      },
    },
    xaxis: {
      ...options.xaxis,
       categories: categories || buildYearCategories(selectedYear),
    },
  };

  const goToPrevYear = (event) => {
    event?.stopPropagation();
    if (onPreviousNavigation) {
      onPreviousNavigation();
      return;
    }
    if (minFiscalYear && selectedYearStart <= minFiscalYear) return;
    setSelectedYearStart((prev) => prev - 1);
  };

  const goToNextYear = (event) => {
    event?.stopPropagation();
    if (onNextNavigation) {
      onNextNavigation();
      return;
    }
    setSelectedYearStart((prev) => prev + 1);
  };

  return (
    <div>
      <WidgetSection
        normalCase
        border
        title={title || "Title not given"}
        TitleAmount={titleAmount || ""}
        TitleAmountTotal={TitleAmountTotal}
        TitleAmountGreen={TitleAmountGreen}
        TitleAmountRed={TitleAmountRed}
        totalTitle={totalTitle}
        headerRightContent={headerRightContent}
      
         greenTitle={greenTitle}
        redTitle={redTitle}
        summaryChipVariant={summaryChipVariant}
        summaryChipsClassName={summaryChipsClassName}
        headerCenterContent={headerCenterContent}
        headerCenterContentInline={headerCenterContentInline}
        height={sectionHeight}
        borderColor={sectionBorderColor}
        bodyBorderColor={sectionBodyBorderColor}
        headerStyle={headerStyle}
        bodyStyle={bodyStyle}
        containerStyle={containerStyle}
        titleClassName={titleClassName}
      >
        <div className="flex flex-col gap-4">
          {chartTopContent}
          <BarGraph
            key={
              refreshOnDataChange
                ? chartId || "yearly-graph"
                : navigationDisplayValue || selectedYear
            }
            data={filteredData}
            options={updatedOptions}
            chartId={chartId || ""}
            responsiveResize={responsiveResize}
            secondParam={secondParam}
            height={chartHeight}
          />

          {!hideYearNavigation && (
          <div className="flex flex-col justify-center items-center gap-1">
            {navigationLabel && (
              <div className="text-black text-content font-semibold">
                {navigationLabel}
              </div>
            )}
            {/* <div className="flex items-center pb-2 gap-4 mt-4"> */}
            <div className="flex items-center gap-4 mt-4">
              <SecondaryButton
                title={<MdNavigateBefore />}
                handleSubmit={goToPrevYear}
                disabled={Boolean(
                  minFiscalYear && selectedYearStart <= minFiscalYear,
                )}
                // externalStyles="min-w-24 px-6 py-2 bg-[#B8BDC6] text-primary font-semibold rounded-lg"
               // disabled={selectedYearIndex === 0}
              />
              {/* <div className="text-sm min-w-[120px] text-center">
                {navigationDisplayValue || selectedYear}
              </div> */}
               <div className="min-w-[110px] text-center text-primary text-content font-semibold">
                {navigationDisplayValue || selectedYear}
              </div>
              <SecondaryButton
                title={<MdNavigateNext />}
                handleSubmit={goToNextYear}
                externalStyles={
                  uniformNavigationButtons
                    ? undefined
                    : "min-w-20 px-6 py-2 bg-[#9ca3af] text-black font-semibold rounded-lg"
                }
               // disabled={selectedYearIndex === fiscalYears.length - 1}
              />
            </div>
          </div>
          )}
        </div>
      </WidgetSection>
    </div>
  );
};

export default YearlyGraph;
