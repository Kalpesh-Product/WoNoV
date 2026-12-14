import { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { toast } from "sonner";
import AgTable from "../../../../components/AgTable";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";

const formatDateTime = (value) =>
  value ? dayjs(value).format("DD-MM-YYYY, hh:mm A") : "-";

const EnergyDailyReadingHistory = () => {
  const { module } = useParams();
  const location = useLocation();
  const axiosPrivate = useAxiosPrivate();
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const storageKey = `energyDailyReadingHistory:${module || "unknown"}`;
  const readingId =
    location.state?.readingId ||
    sessionStorage.getItem(storageKey) ||
    new URLSearchParams(location.search).get("readingId");

  useEffect(() => {
    if (readingId) {
      sessionStorage.setItem(storageKey, readingId);
    }

    let active = true;
    setIsLoading(true);
    axiosPrivate
      .get(`/api/maintenance/energy-daily-history/${module}`, {
        params: { readingId },
      })
      .then(({ data }) => active && setHistory(data.data || []))
      .catch((error) =>
        toast.error(error.response?.data?.message || "Unable to load reading history"),
      )
      .finally(() => { if (active) setIsLoading(false); });
    return () => {
      active = false;
    };
  }, [axiosPrivate, module, readingId, storageKey]);

  const data = useMemo(
    () =>
      history.map((row, index) => ({
        ...row,
        srNo: index + 1,
        addedAtDisplay: formatDateTime(row.addedAt),
        editedAtDisplay: formatDateTime(row.editedAt),
      })),
    [history],
  );

  const columns = [
    {
      field: "srNo",
      headerName: "Sr No",
      minWidth: 105,
      flex: 0.7,
      sort: "desc",
    },
    { field: "unitNo", headerName: "Unit No.", minWidth: 82, flex: 0.7 },
    { field: "meterNo", headerName: "Meter No.", minWidth: 90, flex: 0.8 },
    {
      field: "previousReading",
      headerName: "Last Reading",
      minWidth: 100,
      flex: 0.9,
    },
    {
      field: "currentReading",
      headerName: "New Reading",
      minWidth: 100,
      flex: 0.9,
    },
    { field: "addedBy", headerName: "Added By", minWidth: 100, flex: 0.9 },
    {
      field: "addedAtDisplay",
      headerName: "Added At",
      minWidth: 130,
      flex: 1.15,
    },
    {
      field: "editedBy",
      headerName: "Modified By",
      minWidth: 105,
      flex: 0.95,
    },
    {
      field: "editedAtDisplay",
      headerName: "Modified At",
      minWidth: 130,
      flex: 1.15,
    },
  ];

  const selectedUnitName = data[0]?.unitNo || (module?.startsWith("dtc") ? "DTC" : "ST");

  return (
    <div className="min-w-0 w-full max-w-full p-4">
      <AgTable
        containerClassName="meeting-reports-table book-meetings-table"
        loading={isLoading}
        data={data}
        columns={columns}
        search
        searchAlignment="left"
        exportData
        exportButtonVariant="light"
        hideFilter={false}
        titleDivider
        tableTitle={`${selectedUnitName} - ENERGY READING HISTORY`}
      />
    </div>
  );
};

export default EnergyDailyReadingHistory;
