import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { RiArchiveDrawerLine, RiPagesLine } from "react-icons/ri";
import { MdFormatListBulleted } from "react-icons/md";
import { CgProfile } from "react-icons/cg";
import Card from "../../components/Card";

import DataCard from "../../components/DataCard";
import MuiTable from "../../components/Tables/MuiTable";
import BarGraph from "../../components/graphs/BarGraph";
import YearlyGraph from "../../components/graphs/YearlyGraph";
import PieChartMui from "../../components/graphs/PieChartMui";
import HeatMap from "../../components/graphs/HeatMap";
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { Skeleton } from "@mui/material";
import { useNavigate } from "react-router-dom";
import DonutChart from "../../components/graphs/DonutChart";
import dayjs from "dayjs";
import { useTopDepartment } from "../../hooks/useTopDepartment";
import usePageDepartment from "../../hooks/usePageDepartment";
import useAuth from "../../hooks/useAuth";
import humanTime from "../../utils/humanTime";
import StatusChip from "../../components/StatusChip";
import { getMeetingDisplayStatus } from "../../utils/meetingStatus";
const WidgetSection = lazy(() => import("../../components/WidgetSection"));
import { PERMISSIONS } from "./../../constants/permissions";

const MeetingDashboard = () => {
  const axios = useAxiosPrivate();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const [selectedFY, setSelectedFY] = useState("FY 2025-26");
  const [currentTime, setCurrentTime] = useState(dayjs());
  const userPermissions = auth?.user?.permissions?.permissions || [];

  //------------------------PAGE ACCESS-------------------//

  //------------------------PAGE ACCESS-------------------//

  const { isTop } = useTopDepartment({
    additionalTopUserIds: [
      "67b83885daad0f7bab2f189a",
      "67b83885daad0f7bab2f18a9",
      "67b83885daad0f7bab2f18a6",
    ],
    additionalTopDepartmentIds: [
      "6798bae6e469e809084e24a4",
      "6798ba9de469e809084e2494",
    ],
  });

  const { data: meetingsData = [], isLoading } = useQuery({
    queryKey: ["meetings"],
    queryFn: async () => {
      const response = await axios.get("/api/meetings/get-meetings");
      return response.data;
    },
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });

  // const now = dayjs();

  const { data: roomsData = [], isLoading: isRoomLoading } = useQuery({
    queryKey: ["rooms"],
    queryFn: async () => {
      const response = await axios.get("/api/meetings/get-rooms");
      return response.data;
    },
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });

  const activeRoomsData = useMemo(
    () => roomsData.filter((room) => room.isActive === true),
    [roomsData],
  );

  const activeRoomNames = useMemo(
    () => new Set(activeRoomsData.map((room) => room.name)),
    [activeRoomsData],
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(dayjs());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const { data: holidaysData = [], isLoading: isHolidaysLoading } = useQuery({
    queryKey: ["holidays"],
    queryFn: async () => {
      const response = await axios.get("/api/events/get-holidays");
      return response.data;
    },
  });

  const { data: visitorsData = [], isPending: isVisitorsData } = useQuery({
    queryKey: ["visitors"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/visitors/fetch-visitors");
        return response.data;
      } catch (error) {
        throw new Error(error.response.data.message);
      }
    },
  });

  const cardItems = [
    {
      key: "book",
      title: "Book a Meeting",
      route: "/app/meetings/book-meeting",
      icon: <RiPagesLine />,
    },
    {
      key: "manage",
      title: "Manage Meetings",
      route: "/app/meetings/manage-meetings",
      icon: <RiArchiveDrawerLine />,
      onlyTop: true,
    },
    {
      key: "calendar",
      title: "Calendar",
      route: "/app/meetings/calendar",
      icon: <MdFormatListBulleted />,
    },
    {
      key: "reports",
      title: "Reports",
      route: "/app/meetings/reports",
      icon: <CgProfile />,
    },
    {
      key: "reviews",
      title: "Reviews",
      route: "/app/meetings/client-review",
      icon: <RiPagesLine />,
      onlyTop: true,
    },
    {
      key: "settings",
      title: "Settings",
      route: "/app/meetings/settings",
      icon: <RiPagesLine />,
      onlyTop: true,
    },
  ];

  // Function to calculate total duration in hours
  const calculateTotalDurationInHours = (meetings) => {
    return meetings.reduce((total, meeting) => {
      // Extract the duration string (e.g., "30m", "1h", etc.)
      const durationStr = meeting.duration || "0m";

      // Parse the duration string using dayjs to extract minutes
      const minutes = parseDuration(durationStr);

      // Convert minutes to hours
      const hours = minutes / 60;

      return total + hours;
    }, 0);
  };

  // Function to parse duration like "30m", "1h", etc.
  const parseDuration = (durationStr) => {
    const regex = /(\d+)(m|h)/;
    const match = durationStr.match(regex);
    if (match) {
      const value = parseInt(match[1], 10);
      const unit = match[2];

      if (unit === "m") {
        return value; // Return minutes if 'm'
      } else if (unit === "h") {
        return value * 60; // Convert hours to minutes if 'h'
      }
    }

    return 0; // Default to 0 if no valid duration format is found
  };

  const isBookedMeetingStatus = (meeting) =>
    ["upcoming", "ongoing", "completed", "extended"].includes(
      String(meeting?.meetingStatus || meeting?.status || "").toLowerCase(),
    );

  // Fetch internal meetings
  const meetingsInternal = useMemo(
    () => meetingsData.filter((item) => item.meetingType === "Internal"),
    [meetingsData],
  );

  // Fetch external meetings
  const meetingsExternal = useMemo(
    () => meetingsData.filter((item) => item.meetingType === "External"),
    [meetingsData],
  );

  const meetingColumns = [
    { id: "id", label: "Sr No", align: "left" },
    { id: "roomName", label: "Meeting Rooms", align: "left" },
    {
      id: "status",
      label: "Status",
      align: "left",
      renderCell: (row) => <StatusChip status={row.status} />, // 👈 use your component
    },

    { id: "endTime", label: "End Time", align: "left" },
  ];

  // const fyStart = dayjs("2025-04-01");
  // const fyEnd = dayjs("2026-03-31");
  const currentMonth = dayjs();
  const currentMonthLabel = currentMonth.format("MMM-YY");

  const months = [];
  const monthlyVisitorMap = {};

  for (let i = 0; i < 12; i++) {
    const month = currentMonth.subtract(11 - i, "month");
    const label = month.format("MMM-YY"); // e.g., "Apr-26"
    months.push(label);
    monthlyVisitorMap[label] = 0;
  }

  const visitorCategories = Array.isArray(visitorsData)
    ? visitorsData.map((item) => item.visitorType)
    : [];

  const visitorMap = {};
  visitorsData.forEach(({ visitorType }) => {
    if (!visitorType) return;
    visitorMap[visitorType] = (visitorMap[visitorType] || 0) + 1;
  });
  const visitorTypeRawData = Object.entries(visitorMap).map(
    ([type, count]) => ({
      label: type,
      count,
    }),
  );

  // Populate the map
  visitorsData.forEach((visitor) => {
    const visitDate = dayjs(visitor.dateOfVisit);
    if (!visitDate.isValid()) return;
    const label = visitDate.format("MMM-YY");
    if (monthlyVisitorMap[label] !== undefined) {
      monthlyVisitorMap[label]++;
    }
  });

  const externalGuestsData = [
    {
      name: "Visitors",
      data: months.map((m) => monthlyVisitorMap[m]),
    },
  ];
  const externalGuestsMax = Math.max(
    120,
    Math.ceil(
      Math.max(...months.map((month) => monthlyVisitorMap[month]), 0) / 20,
    ) * 20,
  );
  // const externalGuestsData = [
  //   {
  //     name: "Guests Visited",
  //     data: [45, 32, 60, 75, 80, 55, 90, 20, 50, 40, 70, 85], // Sample guest count per month
  //   },
  // ];

  const externalGuestsOptions = {
    chart: {
      type: "bar",
      fontFamily: "Poppins-Regular",
      toolbar: {
        show: false, // Hide toolbar for cleaner UI
      },
    },
    xaxis: {
      categories: months,
      title: {
        text: "",
      },
      labels: {
        style: {
          fontSize: "8px", // 👈 Set your desired font size here
          fontFamily: "Poppins-Regular", // Optional: ensure it matches your chart font
          colors: "#333", // Optional: label color
        },
      },
    },
    yaxis: {
      max: externalGuestsMax, // Dynamic ceiling so the tallest bar fits cleanly
      min: 0,
      tickAmount: 4,
      forceNiceScale: false,
      title: {
        text: "Guest Count",
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "65%",
        borderRadius: 5,
        dataLabels: {
          position: "top",
        },
      },
    },
    dataLabels: {
      enabled: true, // Disable data labels for a cleaner look
      style: {
        fontSize: "12px",
        colors: ["#000"], // Set label color
      },
      offsetY: -22, // Adjust position slightly above the bars
    },
    colors: ["#08b6bc"], // Blue color bars
  };

  const meetings = [];
  // To check the number of times a meeting room is booked based on timings
  const durationBuckets = ["15", "30", "60", "90", "120", "Others"];
  const durationCount = durationBuckets.reduce((acc, bucket) => {
    acc[bucket] = 0;
    return acc;
  }, {});

  meetingsData.forEach((meeting) => {
    const durationInMinutes = parseDuration(meeting.duration || "0m");

    if (durationInMinutes <= 15) {
      durationCount["15"] += 1;
    } else if (durationInMinutes <= 30) {
      durationCount["30"] += 1;
    } else if (durationInMinutes <= 60) {
      durationCount["60"] += 1;
    } else if (durationInMinutes <= 90) {
      durationCount["90"] += 1;
    } else if (durationInMinutes <= 120) {
      durationCount["120"] += 1;
    } else {
      durationCount.Others += 1;
    }
  });

  // Convert to Pie Chart Data Format
  const meetingPieData = durationBuckets.map((bucket) => ({
    label: bucket,
    value: durationCount[bucket],
  }));

  const meetingPieOptions = {
    chart: { fontFamily: "Poppins-Regular" },
    labels: meetingPieData.map((item) => item.label), // Show "30min", "1hr", etc. on the chart
    legend: {
      position: "right",
    },
    colors: [
      "#1E3D73", // original
      "#34528A", // slightly lighter
      "#4A68A1", // medium shade
      "#608DB8", // lighter
      "#76A2CF", // even lighter
      "#8CB8E6", // lightest
    ],
    dataLabels: {
      enabled: true,
      formatter: (val) => `${val.toFixed(1)}%`, // Show percentage
      style: {
        fontSize: "12px",
        colors: ["#ffff"], // Ensure white text for better visibility
      },
    },
    tooltip: {
      y: {
        formatter: (val) => `${val} meetings`, // Tooltip: "X meetings"
      },
    },
  };

  //Room availabilty pie
  // Sample Room Data
  // const availabilityRooms = [
  //   { roomID: 1, roomName: "Baga", status: "Available" },
  //   { roomID: 2, roomName: "Aqua", status: "Unavailable" },
  //   { roomID: 3, roomName: "Lagoon", status: "Available" },
  //   { roomID: 4, roomName: "Skyline", status: "Unavailable" },
  //   { roomID: 5, roomName: "Vista", status: "Available" },
  //   { roomID: 6, roomName: "Summit", status: "Unavailable" },
  //   { roomID: 7, roomName: "Horizon", status: "Available" },
  // ];

  // 🔁 Transform API response into availabilityRooms format
  const availabilityRooms = useMemo(
    () =>
      roomsData
        .filter((room) => room.isActive)
        .map((room, index) => {
          const roomName = room.name;

          // Check if any current meeting is ongoing for this room
          const hasOngoingMeeting = meetingsData.some((meeting) => {
            return (
              meeting.roomName === roomName &&
              currentTime.isAfter(dayjs(meeting.startTime)) &&
              currentTime.isBefore(dayjs(meeting.endTime))
            );
          });

          return {
            roomID: index + 1,
            roomName,
            status: hasOngoingMeeting ? "Unavailable" : "Available",
          };
        }),
    [roomsData, meetingsData, currentTime],
  );

  const availableRooms = availabilityRooms.filter(
    (r) => r.status === "Available",
  );
  const unavailableRooms = availabilityRooms.filter(
    (r) => r.status === "Unavailable",
  );

  const RoomPieData = [
    { label: "Available", value: availableRooms.length },
    { label: "Unavailable", value: unavailableRooms.length },
  ];

  const RoomOptions = {
    chart: { fontFamily: "Poppins-Regular" },
    labels: RoomPieData.map((item) => item.label),
    legend: { show: false },
    dataLabels: {
      enabled: true,
      formatter: (val) => `${val.toFixed(1)}%`,
    },
    tooltip: {
      y: {
        formatter: (val, { seriesIndex }) =>
          `${RoomPieData[seriesIndex].label}: ${val} rooms`,
      },
    },
    colors: ["#54C4A7", "#EB5C45"],
  };

  const CustomLegend = (
    <div>
      <div className="h-[320px] px-4 overflow-y-scroll">
        {availabilityRooms
          .sort((a, b) => (a.status === "Available" ? 1 : -1))
          .map((room, index) => (
            <div key={index} className="flex items-center mb-1">
              <span
                className="w-2 h-2 rounded-full mr-2"
                style={{
                  backgroundColor:
                    room.status === "Available" ? "#28a745" : "#dc3545",
                }}
              ></span>
              <span className="text-content text-gray-400">
                {room.roomName}
              </span>
            </div>
          ))}
      </div>
    </div>
  );
  const BookingMonths = [
    "Apr-24",
    "May-24",
    "Jun-24",
    "Jul-24",
    "Aug-24",
    "Sep-24",
    "Oct-24",
    "Nov-24",
    "Dec-24",
    "Jan-25",
    "Feb-25",
    "Mar-25",
  ];

  // const monthMap = new Map()
  // const calculateBookedHoursPerMonth = meetingsData.map((meeting)=>{

  //   const date = new Date(meeting.startDate)
  //   const month = date.getMonth()
  //   const hours = month.duration * 24
  //   if(!monthMap.has(month)){
  //     monthMap.set({month:hours})
  //   }

  // })

  // const totalBookableHours = 1980;
  // Example booked hours data per month
  const actualBookedHoursPerMonth = {
    Apr: 1300,
    May: 1400,
    Jun: 1550,
    Jul: 1650,
    Aug: 1700,
    Sep: 1800,
    Oct: 1900,
    Nov: 1850,
    Dec: 1950,
    Jan: 1500,
    Feb: 1600,
    Mar: 1750,
  };

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  // Build full month range from Apr to Mar (12 months) across multiple years
  const currentYear = new Date().getFullYear();
  const startYear = currentYear - 1; // Go one year back to cover more data if needed
  const yearsToGenerate = 3; // e.g., FY 2023-24, 2024-25, 2025-26

  const fullMonthLabels = [];

  for (let y = 0; y < yearsToGenerate; y++) {
    const fyStart = new Date(startYear + y, 3); // April of the year
    for (let m = 0; m < 12; m++) {
      const date = new Date(fyStart.getFullYear(), fyStart.getMonth() + m);
      const label =
        date.toLocaleString("default", { month: "short" }) +
        "-" +
        date.getFullYear().toString().slice(-2);
      fullMonthLabels.push(label);
    }
  }

  // Map: label → duration
  const monthMap = new Map();

  meetingsData
    .filter(
      (meeting) =>
        activeRoomNames.has(meeting.roomName) &&
        isBookedMeetingStatus(meeting),
    )
    .forEach((meeting) => {
      const date = new Date(meeting.date);
      const label =
        date.toLocaleString("default", { month: "short" }) +
        "-" +
        date.getFullYear().toString().slice(-2);

      const durationMinutes = parseDuration(meeting.duration || "0m");
      const durationHours = durationMinutes / 60;

      const current = monthMap.get(label) || 0;
      monthMap.set(label, current + durationHours);
    });

  const monthlyBookedHours = {};
  for (let label of fullMonthLabels) {
    monthlyBookedHours[label] = monthMap.get(label) || 0;
  }

  // Capacity assumptions used for utilization/occupancy calculations.
  const WORKING_HOURS_PER_DAY = 9;
  const countWeekdaysInMonth = (year, monthIndex) => {
    const lastDay = new Date(year, monthIndex + 1, 0).getDate();
    let bookableDays = 0;

    for (let day = 1; day <= lastDay; day++) {
      const weekday = new Date(year, monthIndex, day).getDay();
      if (weekday >= 1 && weekday <= 6) bookableDays += 1; // Mon-Sat
    }

    return bookableDays;
  };

  // 🔁 Group data by FY
  const groupedDataMap = new Map();
  const bookedHoursByFY = new Map();
  const totalBookedHours = Object.values(monthlyBookedHours).reduce(
    (acc, hours) => acc + hours,
    0,
  );

  fullMonthLabels.forEach((label) => {
    const [monthAbbr, yearSuffix] = label.split("-");
    const fullYear = parseInt("20" + yearSuffix);
    const monthIndex = new Date(`${monthAbbr} 1, ${fullYear}`).getMonth();

    const fyStartYear = monthIndex < 3 ? fullYear - 1 : fullYear;
    const fyLabel = `FY ${fyStartYear}-${String(
      (fyStartYear + 1) % 100,
    ).padStart(2, "0")}`;

    if (!groupedDataMap.has(fyLabel)) groupedDataMap.set(fyLabel, []);
    if (!bookedHoursByFY.has(fyLabel)) bookedHoursByFY.set(fyLabel, 0);

    const bookedHours = monthlyBookedHours[label];
    const workingDays = countWeekdaysInMonth(fullYear, monthIndex);
    const totalBookableHoursForMonth =
      activeRoomsData.length * WORKING_HOURS_PER_DAY * workingDays;

    const utilizationPercent =
      totalBookableHoursForMonth > 0
        ? (bookedHours / totalBookableHoursForMonth) * 100
        : 0;

    bookedHoursByFY.set(fyLabel, bookedHoursByFY.get(fyLabel) + bookedHours);

    groupedDataMap.get(fyLabel).push({
      x: label,
      y: utilizationPercent,
      bookedHours,
      totalBookableHoursForMonth,
    });
  });

  const selectedFYKey = Array.from(bookedHoursByFY.keys()).find(
    (key) => key.trim() === selectedFY.trim(),
  );
  const fyBookedHours = bookedHoursByFY.get(selectedFYKey) || totalBookedHours;

  // ✅ Final series for YearlyGraph
  const averageBookingSeries = Array.from(groupedDataMap.entries()).map(
    ([group, data]) => ({
      group,
      data,
    }),
  );

  console.log("[MeetingDashboard][AvgUtilization][FYSeries]", {
    fullMonthLabels,
    monthlyBookedHours,
    bookedHoursByFY: Object.fromEntries(bookedHoursByFY.entries()),
    averageBookingSeries,
  });

  const averageBookingOptions = {
    chart: {
      type: "bar",
      toolbar: false,
      fontFamily: "Poppins-Regular",
      events: {
        dataPointSelection: function (event, chartContext, config) {
          const clickedMonthName =
            config.w.config.xaxis.categories[config.dataPointIndex];
          const [clickedMonth, clickedYearSuffix] = clickedMonthName.split("-");

          const monthMeetings = meetingsData.filter((meeting) => {
            const date = new Date(meeting.date);
            const meetingMonthAbbr = date.toLocaleString("default", {
              month: "short",
            });
            const meetingYearSuffix = date.getFullYear().toString().slice(-2);

            return (
              activeRoomNames.has(meeting.roomName) &&
              isBookedMeetingStatus(meeting) &&
              meetingMonthAbbr === clickedMonth &&
              meetingYearSuffix === clickedYearSuffix
            );
          });

          if (monthMeetings.length === 0) return;

          const month = new Date(monthMeetings[0].date).toLocaleString(
            "default",
            {
              month: "long",
            },
          );
          const year = new Date(monthMeetings[0].date).getFullYear();

          navigate(`/app/meetings/${month}-${year}-meetings`, {
            state: { meetings: monthMeetings },
          });
        },
      },
    },
    xaxis: { categories: fullMonthLabels },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 4, // 100 / 4 = 25 per step → 0, 25, 50, 75, 100, 125, 150, 175, 200
      title: { text: "Utilization (%)" },
      labels: {
        formatter: (value) => Math.round(value),
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => val.toFixed(1) + "%",
      style: {
        fontSize: "11px",
        colors: ["#ffff"],
      },
    },
    plotOptions: {
      bar: {
        dataLabels: {
          position: "top",
        },
        borderRadius: 5,
        columnWidth: "40%",
      },
    },
    // tooltip: {
    //   enabled: true, // or false to disable
    //   y: {
    //     formatter: function (val, { seriesIndex, dataPointIndex, w }) {
    //       const monthLabel = w.config.xaxis.categories?.[dataPointIndex];
    //       const actualHours = Number(monthlyBookedHours?.[monthLabel]) || 0;
    //       console.log("[MeetingDashboard][AvgUtilization][Tooltip]", {
    //         monthLabel,
    //         seriesIndex,
    //         dataPointIndex,
    //         utilizationPercent: val,
    //         actualHours,
    //       });
    //       return `${actualHours.toFixed(0)} hrs`;
    //     },
    //     title: {
    //       formatter: () => "Total hours : ", // 🔥 Hides "Series 1"
    //     },
    //   },
    //   x: {
    //     formatter: function (val) {
    //       return `Month: ${val}`; // Customizes "May-25"
    //     },
    //   },
    // },
    tooltip: {
      enabled: true,
      custom: function ({ seriesIndex, dataPointIndex, w }) {
        const monthLabel = w.config.xaxis.categories?.[dataPointIndex];
        const actualHours = Number(monthlyBookedHours?.[monthLabel]) || 0;

        const [monthAbbr, yearSuffix] = (monthLabel || "").split("-");
        const fullYear = parseInt("20" + yearSuffix);
        const monthIndex = new Date(`${monthAbbr} 1, ${fullYear}`).getMonth();

        // ✅ Same formula used in groupedDataMap
        const workingDays = countWeekdaysInMonth(fullYear, monthIndex);
        const totalAvailableHours =
          activeRoomsData.length * WORKING_HOURS_PER_DAY * workingDays;

        // const calcHours = (buildingName) =>
        //   meetingsData
        //     .filter((m) => {
        //       const date = new Date(m.date);
        //       const mAbbr = date.toLocaleString("default", { month: "short" });
        //       const mYear = date.getFullYear().toString().slice(-2);
        //       return (
        //         mAbbr === monthAbbr &&
        //         mYear === yearSuffix &&
        //         m.location?.building?.buildingName === buildingName
        //       );
        //     })
        //     .reduce(
        //       (sum, m) => sum + parseDuration(m.duration || "0m") / 60,
        //       0,
        //     );

        const calcHours = (buildingName) =>
          meetingsData
            .filter((m) => {
              const date = new Date(m.date);
              // ✅ Use same label-building logic as monthMap
              const mLabel =
                date.toLocaleString("default", { month: "short" }) +
                "-" +
                date.getFullYear().toString().slice(-2);
              return (
                activeRoomNames.has(m.roomName) &&
                isBookedMeetingStatus(m) &&
                mLabel === monthLabel && // ✅ compare full label, not split parts
                m.location?.building?.buildingName === buildingName
              );
            })
            .reduce(
              (sum, m) => sum + parseDuration(m.duration || "0m") / 60,
              0,
            );

        const stcHours = calcHours("Sunteck Kanaka");
        const dtcHours = calcHours("Dempo Trade Centre");

        const stcPct =
          actualHours > 0 ? ((stcHours / actualHours) * 100).toFixed(1) : 0;
        const dtcPct =
          actualHours > 0 ? ((dtcHours / actualHours) * 100).toFixed(1) : 0;
        const unaccounted = actualHours - stcHours - dtcHours;

        return `
  <div style="padding: 8px 12px; font-family: Poppins-Regular; font-size: 12px; line-height: 1.8;">
    
    <!-- ✅ Replace "Month: Apr-26" with utilization % -->
    <div style="display:flex; justify-content:space-between; gap:24px;">
    <span><b>${(((stcHours + dtcHours) / totalAvailableHours) * 100).toFixed(1)}%</b></span>
      <span style="color:#555;">Utilization</span>
    </div>
<hr/>
    <!-- ✅ Numbers on left, labels on right -->
    <div style="display:flex; justify-content:space-between; gap:24px;">
      <span><b>${totalAvailableHours.toFixed(0)} hrs</b></span>
      <span style="color:#555;">Total Monthly Hours</span>
    </div>
    <hr/>
    <div style="display:flex; justify-content:space-between; gap:24px;">
      <span><b>${actualHours.toFixed(1)} hrs</b></span>
      <span style="color:#555;">Total Consumed Hours</span>
    </div>
    <hr/>
    <div style="display:flex; justify-content:space-between; gap:24px;">
      <span><b>${stcHours.toFixed(1)} hrs</b></span>
      <span style="color:#555;">STC</span>
    </div>
    <hr/>
    <div style="display:flex; justify-content:space-between; gap:24px;">
      <span><b>${dtcHours.toFixed(1)} hrs</b></span>
      <span style="color:#555;">DTC</span>
    </div>

  </div>
`;
      },
      x: { show: false },
    },
  };

  const meetingsInCurrentMonth = meetingsData.filter(
    (meeting) =>
      dayjs(meeting.date).isValid() &&
      dayjs(meeting.date).isSame(currentMonth, "month"),
  );
  const cancelledMeetingsInCurrentMonthCount = meetingsData.filter(
    (meeting) =>
      meeting.meetingStatus === "Cancelled" &&
      dayjs(meeting.date).isValid() &&
      dayjs(meeting.date).isSame(currentMonth, "month"),
  ).length;
  const bookedHours = meetingsInCurrentMonth.reduce((acc, room) => {
    const name = room.roomName;
    const hours = parseInt(room.duration) / 60 || 0;

    if (acc[name]) {
      acc[name] += hours;
    } else {
      acc[name] = hours;
    }

    return acc;
  }, {});

  const roomNames = roomsData.map((room) => room.name).sort();

  const actualBookedHours = {};
  roomNames.forEach((name) => {
    actualBookedHours[name] = bookedHours[name] || 0;
  });

  const rooms = roomNames;

  const currentMonthWorkingDays = countWeekdaysInMonth(
    currentMonth.year(),
    currentMonth.month(),
  );
  const roomBookableHoursInCurrentMonth =
    WORKING_HOURS_PER_DAY * currentMonthWorkingDays;

  // Calculate occupancy percentage per room for current month.
  const processedRoomsData = Object.keys(actualBookedHours).map((room) => ({
    x: room,
    y:
      roomBookableHoursInCurrentMonth > 0
        ? (actualBookedHours[room] / roomBookableHoursInCurrentMonth) * 100
        : 0,
  }));

  const averageOccupancySeries = [
    { name: "Average Occupancy", data: processedRoomsData },
  ];

  const averageOccupancyOptions = {
    chart: { type: "bar", fontFamily: "Poppins-Regular", toolbar: false },
    xaxis: { categories: rooms },
    yaxis: {
      max: 100,
      title: { text: "Occupancy (%)" },
      labels: {
        formatter: function (value) {
          return Math.round(value) + "%";
        },
      },
    },
    tooltip: {
      y: {
        formatter: function (value, { dataPointIndex }) {
          const roomName = rooms[dataPointIndex];
          const actual = actualBookedHours[roomName];
          return `${actual.toFixed(0)} hours booked`;
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return val.toFixed(0) + "%";
      },
      style: {
        fontSize: "11px",
        colors: ["#000"],
      },
      offsetY: -22,
    },
    plotOptions: {
      bar: {
        dataLabels: {
          position: "top",
        },
        borderRadius: 5,
        columnWidth: "40%",
      },
    },
    colors: ["#2DC1C6"],
  };

  // Heatmap for meeting timeslots
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const timeSlots = [
    "8AM-9AM",
    "9AM-10AM",
    "10AM-11AM",
    "11AM-12PM",
    "12PM-1PM",
    "1PM-2PM",
    "2PM-3PM",
    "3PM-4PM",
    "4PM-5PM",
    "5PM-6PM",
    "6PM-7PM",
    "7PM-8PM",
  ];

  function getCurrentWeekDays() {
    const today = new Date();
    const day = today.getDay(); // 0 (Sun) to 6 (Sat)
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((day + 6) % 7)); // Move to Monday
    monday.setHours(0, 0, 0, 0);

    const weekDays = [];

    for (let i = 0; i < 6; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      date.setHours(0, 0, 0, 0);
      weekDays.push(date);
    }

    return weekDays;
  }

  // Convert Date to Time Slot Label (e.g., 10AM–11AM)
  function getTimeSlotLabel(date) {
    const hour = date.getHours();
    if (hour >= 8 && hour < 20) {
      const ampm = hour < 12 ? "AM" : "PM";
      const nextHour = hour + 1;
      const nextAMPM = nextHour < 12 ? "AM" : "PM";
      const start = hour % 12 === 0 ? 12 : hour % 12;
      const end = nextHour % 12 === 0 ? 12 : nextHour % 12;
      return `${start}${ampm}-${end}${nextAMPM}`;
    }
    return null;
  }

  const weekdays = getCurrentWeekDays();

  // Create a [timeSlot][dayIndex] matrix initialized with 0s
  const matrix = Array(timeSlots.length)
    .fill(null)
    .map(() => Array(7).fill(0));

  meetingsData.forEach((meeting) => {
    const date = new Date(meeting.startTime);
    date.setSeconds(0, 0); // remove milliseconds

    // Match meeting to current week (Mon–Fri)
    for (let i = 0; i < weekdays.length; i++) {
      const weekDate = weekdays[i];

      // Format both to YYYY-MM-DD for accurate day match
      const meetingDayStr = date.toISOString().split("T")[0];
      const weekDayStr = weekDate.toISOString().split("T")[0];

      if (meetingDayStr === weekDayStr) {
        const timeSlot = getTimeSlotLabel(date);
        const slotIndex = timeSlots.indexOf(timeSlot);
        if (slotIndex !== -1) {
          matrix[slotIndex][i]++;
        }
      }
    }
  });

  // Convert to heatmap format
  const heatmapData = timeSlots.map((slot, slotIndex) => ({
    name: slot,
    data: days.map((day, dayIndex) => ({
      x: day,
      y: matrix[slotIndex][dayIndex], // No more 0 for Sat/Sun
    })),
  }));

  const heatmapOptions = {
    chart: {
      type: "heatmap",
      toolbar: { show: false },
      fontFamily: "Poppins-Regular",
    },
    dataLabels: { enabled: false },
    colors: ["#d1d5db", "#B2FFB2", "#4CAF50", "#2E7D32", "#1B5E20"], // White to Dark Green Scale
    plotOptions: {
      heatmap: {
        colorScale: {
          ranges: [
            { from: 0, to: 0, color: "#d1d5db", name: "No Bookings" }, // White (No data)
            { from: 1, to: 5, color: "#B2FFB2", name: "Low (1-5)" }, // Light Green
            { from: 6, to: 10, color: "#4CAF50", name: "Moderate (6-10)" }, // Green
            { from: 11, to: 15, color: "#2E7D32", name: "High (11-15)" }, // Dark Green
            { from: 16, to: 20, color: "#1B5E20", name: "Very High (16-20)" }, // Darkest Green
          ],
        },
      },
    },
    xaxis: { categories: days },
    tooltip: {
      y: {
        formatter: (val) => (val > 0 ? `${val} Bookings` : "No Bookings"),
      },
    },
  };

  const housekeepingMap = {
    cleaning: 0,
    clean: 0,
  };

  roomsData.forEach((room) => {
    const status = room.housekeepingStatus || "Completed";

    if (status === "Pending") housekeepingMap.cleaning += 1;
    if (status === "Completed") housekeepingMap.clean += 1;
  });

  const housekeepingStatusSeries = [
    housekeepingMap.cleaning,
    housekeepingMap.clean,
  ];

  //ACCESS CONFIG//
  const cardsConfig = [
    {
      key: "book",
      title: "Book a Meeting",
      route: "/app/meetings/book-meeting",
      icon: <RiPagesLine />,
      permission: PERMISSIONS.MEETINGS_BOOK_MEETING.value,
    },
    {
      key: "manage",
      title: "Manage Meetings",
      route: "/app/meetings/manage-meetings",
      icon: <RiArchiveDrawerLine />,
      permission: PERMISSIONS.MEETINGS_MANAGE_MEETINGS.value,
    },
    {
      key: "calendar",
      title: "Calendar",
      route: "/app/meetings/calendar",
      icon: <MdFormatListBulleted />,
      permission: PERMISSIONS.MEETINGS_CALENDAR.value,
    },
    {
      key: "reports",
      title: "Reports",
      route: "/app/meetings/reports",
      icon: <CgProfile />,
      permission: PERMISSIONS.MEETINGS_REPORTS.value,
    },
    {
      key: "reviews",
      title: "Data",
      route: "/app/meetings/client-credit",
      icon: <RiPagesLine />,
      permission: PERMISSIONS.MEETINGS_DATA_CARD.value,
    },
    {
      key: "settings",
      title: "Settings",
      route: "/app/meetings/settings",
      icon: <RiPagesLine />,
      permission: PERMISSIONS.MEETINGS_SETTINGS.value,
    },
  ];
  const allowedCards = cardsConfig.filter(
    (card) => !card.permission || userPermissions.includes(card.permission),
  );

  const pieChartsConfig = [
    {
      layout: 1,
      key: "roomStatus",
      title: "Room Availability Status",
      height: 400,
      border: true,
      data: RoomPieData,
      options: RoomOptions,
      customLegend: CustomLegend,
      permission: PERMISSIONS.MEETINGS_ROOM_STATUS.value,
    },
  ];
  const allowedPieCharts = pieChartsConfig.filter(
    (widget) =>
      !widget.permission || userPermissions.includes(widget.permission),
  );

  const donutChartConfig = [
    {
      layout: 1,
      key: "housekeepingStatus",
      title: "Cleaning & Hygiene Status",
      titleLabel: "Today",
      border: true,

      series: housekeepingStatusSeries,
      labels: ["Cleaning", "Clean"],
      colors: ["#ffc107", "#28a745"],
      centerLabel: "Meeting Rooms",
      tooltipValue: housekeepingStatusSeries,
      width: 457,
      permission: PERMISSIONS.MEETINGS_HOUSEKEEPING_STATUS.value,
    },
  ];

  const allowedDonutCharts = donutChartConfig.filter(
    (widget) =>
      !widget.permission || userPermissions.includes(widget.permission),
  );

  const currentMonthDurationInHours =
    calculateTotalDurationInHours(meetingsInCurrentMonth);

  const dataCardConfigs = [
    {
      key: "hoursBooked",
      title: "Total",
      data: currentMonthDurationInHours.toFixed(0),
      description: "Hours Booked",
      route: "reports",
      permission: PERMISSIONS.MEETINGS_HOURS_BOOKED.value,
    },
    {
      key: "uniqueBookings",
      title: "Total",
      data: meetingsInCurrentMonth.length || 0,
      description: "Unique Bookings",
      route: "reports",
      permission: PERMISSIONS.MEETINGS_UNIQUE_BOOKINGS.value,
    },
    {
      key: "bizNestBookings",
      title: "Total",
      data:
        meetingsInCurrentMonth.filter(
          (item) =>
            item.meetingType === "Internal" && item.client === "BIZNest",
        ).length || 0,
      description: "BIZ Nest Bookings",
      route: "reports",
      onClick: () => navigate("reports?source=biz-nest"),
      permission: PERMISSIONS.MEETINGS_BIZ_NEST_BOOKINGS.value,
    },
    {
      key: "guestBookings",
      title: "Total",
      data: meetingsInCurrentMonth.filter((item) => item.meetingType === "External")
        .length,
      description: "Guest Bookings",
      route: "reports",
      onClick: () => navigate("reports?source=guest-bookings"),
      permission: PERMISSIONS.MEETINGS_GUEST_BOOKINGS.value,
    },
    {
      key: "averageHoursBooked",
      title: "Average",
      data:
        meetingsInCurrentMonth.length > 0
          ? (
              meetingsInCurrentMonth.reduce((sum, item) => {
                const duration = parseInt(item.duration?.replace("m", ""));
                return isNaN(duration) ? sum : sum + duration;
              }, 0) /
              60 /
              meetingsInCurrentMonth.length
            ).toFixed(2)
          : 0,
      description: "Hours Booked",
      route: "reports",
      permission: PERMISSIONS.MEETINGS_AVERAGE_HOURS_BOOKED.value,
    },
    {
      key: "hoursCancelled",
      title: "Total",
      data: cancelledMeetingsInCurrentMonthCount || 0,
      // data:
      //   meetingsData
      //     .filter((item) => item.meetingStatus === "Cancelled")
      //     .reduce(
      //       (sum, item) => sum + parseInt(item.duration.replace("m", "")),
      //       0,
      //     ) / 60,
      description: "Hours Cancelled",
      route: "reports",
      onClick: () => navigate("reports?source=cancelled"),
      permission: PERMISSIONS.MEETINGS_HOURS_CANCELLED.value,
    },
  ];

  const allowedDataCards = dataCardConfigs.filter(
    (card) => !card.permission || userPermissions.includes(card.permission),
  );

  const meetingGraphsConfigs = [
    {
      key: "averageMeetingRoomUtilization",
      titleAmount: `TOTAL BOOKED HOURS : ${fyBookedHours.toFixed(0)}`,
      title: "AVERAGE MEETING ROOM UTILIZATION",
      data: averageBookingSeries,
      options: averageBookingOptions,
      onYearChange: (fyLabel) => {
        setSelectedFY(fyLabel);
      },
      permission: PERMISSIONS.MEETINGS_AVERAGE_ROOM_UTILIZATION.value,
    },
  ];

  const allowedMeetingGraphs = meetingGraphsConfigs.filter((graph) =>
    userPermissions.includes(graph.permission),
  );

  const barGraphsConfig = [
    {
      key: "externalGuestsVisited",
      permission: PERMISSIONS.MEETINGS_EXTERNAL_GUESTS_VISITED.value,
      title: "External Guests Visited",
      titleLabel: currentMonthLabel,
      data: externalGuestsData,
      options: externalGuestsOptions,
    },
    {
      key: "averageOccupancy",
      permission: PERMISSIONS.MEETINGS_AVERAGE_OCCUPANCY.value,
      title: "Average Occupancy Of Rooms in %",
      titleLabel: currentMonthLabel,
      data: averageOccupancySeries,
      options: averageOccupancyOptions,
    },
  ];
  const allowedBarGraphs = barGraphsConfig.filter((graph) =>
    userPermissions.includes(graph.permission),
  );

  const tablesConfig = [
    {
      key: "internalOngoingMeetings",
      permission: PERMISSIONS.MEETINGS_INTERNAL_ONGOING_MEETINGS.value,
      title: "INTERNAL ONGOING MEETINGS HOURLY",
      rows: meetingsInternal
        .filter((item) => item.meetingStatus === "Ongoing")
        .map((item, index) => ({
          id: index + 1,
          roomName: item.roomName,
          meetingType: item.meetingType,
          endTime: humanTime(item.endTime),
          unitName: item.location?.unitName,
          status: getMeetingDisplayStatus(item),
        })),
      columns: meetingColumns,
    },
    {
      key: "externalOngoingMeetings",
      permission: PERMISSIONS.MEETINGS_EXTERNAL_ONGOING_MEETINGS.value,
      title: "EXTERNAL ONGOING MEETINGS HOURLY",
      rows: meetingsExternal
        .filter((item) => item.meetingStatus === "Ongoing")
        .map((item, index) => ({
          id: index + 1,
          roomName: item.roomName,
          meetingType: item.meetingType,
          endTime: humanTime(item.endTime),
          unitName: item.location?.unitName,
          status: getMeetingDisplayStatus(item),
        })),
      columns: meetingColumns,
    },
  ];
  const allowedTables = tablesConfig.filter((table) =>
    userPermissions.includes(table.permission),
  );

  const specialGraphsConfig = [
    {
      key: "busyTimeWeek",
      permission: PERMISSIONS.MEETINGS_BUSY_TIME_WEEK.value,
      type: "heatmap",
      title: "Busy time during the week",
      data: heatmapData,
      options: heatmapOptions,
      height: 395,
      width: 550,
    },
    {
      key: "meetingDurationBreakdown",
      permission: PERMISSIONS.MEETINGS_DURATION_BREAKDOWN.value,
      type: "pie",
      title: "Meeting Duration Breakdown",
      data: meetingPieData,
      options: meetingPieOptions,
      height: 410,
      width: 550,
    },
  ];
  const allowedSpecialGraphs = specialGraphsConfig.filter((graph) =>
    userPermissions.includes(graph.permission),
  );

  const meetingsWidgets = [
    {
      layout: allowedMeetingGraphs.length || 1,
      widgets: allowedMeetingGraphs.map((graph) => (
        <Suspense
          key={graph.key}
          fallback={
            <div className="flex flex-col gap-2">
              <Skeleton variant="text" width={200} height={30} />
              <Skeleton variant="rectangular" width="100%" height={300} />
            </div>
          }
        >
          <YearlyGraph
            titleAmount={graph.titleAmount}
            title={graph.title}
            data={graph.data}
            options={graph.options}
            onYearChange={graph.onYearChange}
          />
        </Suspense>
      )),
    },
    // {
    //   layout: cardItems.filter((item) => !item.onlyTop || isTop).length,
    //   widgets: cardItems
    //     .filter((item) => !item.onlyTop || isTop)
    //     .map((item) => (
    //       <Card
    //         key={item.key}
    //         route={item.route}
    //         title={item.title}
    //         icon={item.icon}
    //       />
    //     )),
    // },

    {
      layout: allowedCards.length, // ✅ dynamic layout
      widgets: allowedCards.map((card) => (
        <Card
          key={card.title}
          route={card.route}
          title={card.title}
          icon={card.icon}
        />
      )),
    },

    {
      layout: 3,
      widgets: allowedDataCards.map((card) => (
        <DataCard
          key={card.key}
          title={card.title}
          data={card.data}
          description={card.description}
          route={card.route}
          onClick={card.onClick}
          loading={isLoading}
        />
      )),
    },
    {
      layout: allowedTables.length,
      widgets: allowedTables.map((table) => (
        <MuiTable showTableControls={false}
          meetingTableStyle
          key={table.key}
          Title={table.title}
          rows={table.rows}
          columns={table.columns}
          rowsToDisplay={table.rows.length > 0 ? table.rows.length : 8}
          scroll={true}
          loading={isLoading}
        />
      )),
    },
    {
      layout: allowedBarGraphs.length,
      widgets: allowedBarGraphs.map((bar) => (
        <WidgetSection
          key={bar.key}
          layout={1}
          border
          title={bar.title}
          titleLabel={bar.titleLabel}
          padding
        >
          <BarGraph data={bar.data} options={bar.options} />
        </WidgetSection>
      )),
    },
    {
      layout: allowedSpecialGraphs.length,
      widgets: allowedSpecialGraphs.map((graph) =>
        graph.type === "heatmap" ? (
          <WidgetSection key={graph.key} layout={1} title={graph.title} border>
            <HeatMap
              data={graph.data}
              options={graph.options}
              height={graph.height}
              width={graph.width}
            />
          </WidgetSection>
        ) : (
          <WidgetSection key={graph.key} layout={1} title={graph.title} border>
            <PieChartMui
              data={graph.data}
              options={graph.options}
              height={graph.height}
              width={graph.width}
              centerAlign
            />
          </WidgetSection>
        ),
      ),
    },
    {
      layout: 2,
      widgets: [
        ...allowedPieCharts.map((item) => (
          <WidgetSection
            key={item.key}
            layout={item.layout}
            title={item.title}
            border={item.border}
          >
            <div className="relative flex items-center justify-center">
              {/* CHART – perfectly centered */}
              <div className="w-[400px] h-[320px]">
                <PieChartMui
                  data={item.data}
                  options={item.options}
                  width={320}
                  height={320}
                />
              </div>

              {/* LEGEND – stays on right */}
              {item.customLegend && (
                <div className="absolute right-0 max-h-[320px] overflow-y-auto">
                  {item.customLegend}
                </div>
              )}
            </div>
          </WidgetSection>
        )),
        ...allowedDonutCharts.map((item) => (
          <WidgetSection
            key={item.key} // Add a key if possible!
            layout={item.layout}
            border={item.border}
            titleLabel={item.titleLabel}
            title={item.title}
          >
            <div className="flex justify-center">
              <DonutChart
                series={item.series}
                labels={item.labels}
                colors={item.colors}
                centerLabel={item.centerLabel}
                tooltipValue={item.tooltipValue}
                width={item.width}
              />
            </div>
          </WidgetSection>
        )),
      ],
    },
  ];

  return (
    <div>
      <div>
        {meetingsWidgets
          .filter((widget) => widget.widgets && widget.widgets.length > 0)
          .map((widget, index) => (
            <div key={index}>
              <WidgetSection layout={widget.layout}>
                {widget.widgets}
              </WidgetSection>
            </div>
          ))}
      </div>
    </div>
  );
};

export default MeetingDashboard;
