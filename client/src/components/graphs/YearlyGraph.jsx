import React, { useEffect, useState } from "react";
import WidgetSection from "../WidgetSection";
import BarGraph from "./BarGraph";
import DashboardBarChart from "../dashboard/DashboardBarChart";
import DashboardSection from "../dashboard/DashboardSection";
import ChartFrame from "../dashboard/ChartFrame";
import { chartAnimations } from "../dashboard/dashboardTheme";
import PeriodPager from "../dashboard/PeriodPager";
import SecondaryButton from "../SecondaryButton";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";

const YearlyGraph = ({
  options = {},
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
  chartFrameHeight,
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
  sharedDashboardBarChart = false,
  sharedDashboardBarChartProps = {},
  sharedSectionFrame = false,
  dashboardSectionChips = [],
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
      ...(sharedSectionFrame ? { animations: chartAnimations(350) } : {}),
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

  const sectionContent = (
    <div className={`flex flex-col ${sharedDashboardBarChart ? "gap-2" : "gap-4"}`}>
      {chartTopContent}
      {sharedDashboardBarChart ? (
        chartFrameHeight ? (
          <ChartFrame height={chartFrameHeight}>
            <DashboardBarChart
              categories={updatedOptions.xaxis?.categories || []}
              series={filteredData}
              height={chartHeight || 300}
              {...sharedDashboardBarChartProps}
            />
          </ChartFrame>
        ) : (
          <DashboardBarChart
            categories={updatedOptions.xaxis?.categories || []}
            series={filteredData}
            height={chartHeight || 300}
            {...sharedDashboardBarChartProps}
          />
        )
      ) : (
        sharedSectionFrame ? (
          <ChartFrame height={chartFrameHeight || chartHeight || 300}>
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
          </ChartFrame>
        ) : (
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
        )
      )}

      {!hideYearNavigation && (
        <div className="flex flex-col items-center justify-center gap-1">
          {navigationLabel && (
            <div className="text-black text-content font-semibold">
              {navigationLabel}
            </div>
          )}
          {sharedDashboardBarChart ? (
            <PeriodPager
              label={navigationDisplayValue || selectedYear}
              unit="financial year"
              compact
              onPrevious={
                minFiscalYear && selectedYearStart <= minFiscalYear
                  ? undefined
                  : goToPrevYear
              }
              onNext={goToNextYear}
            />
          ) : (
            <div className="mt-4 flex items-center gap-4">
              <SecondaryButton
                title={<MdNavigateBefore />}
                handleSubmit={goToPrevYear}
                disabled={Boolean(
                  minFiscalYear && selectedYearStart <= minFiscalYear,
                )}
              />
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
              />
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div>
      {sharedDashboardBarChart || sharedSectionFrame ? (
        <DashboardSection
          title={title || "Title not given"}
          chips={dashboardSectionChips}
          headerRightContent={headerRightContent}
        >
          {sectionContent}
        </DashboardSection>
      ) : (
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
          {sectionContent}
        </WidgetSection>
      )}
    </div>
  );
};

export default YearlyGraph;
