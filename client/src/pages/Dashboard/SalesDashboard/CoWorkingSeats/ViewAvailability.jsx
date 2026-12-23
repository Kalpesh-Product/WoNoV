import React, { useState } from "react";
import { Skeleton } from "@mui/material";
import TabLayout from "../../../../components/Tabs/TabLayout";
import TableLoadingSkeleton from "../../../../components/Tables/TableLoadingSkeleton";
import AgTable from "../../../../components/AgTable";
import occupied from "../../../../assets/biznest/occupancy/occupied-701.jpeg";
import cleared from "../../../../assets/biznest/occupancy/clear-701.png";
import MuiModal from "../../../../components/MuiModal";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import { MdOutlineRemoveRedEye, MdUploadFile } from "react-icons/md";
import ViewDetailsModal from "../../../../components/ViewDetailsModal";
import dayjs from "dayjs";
import CollapsibleTable from "../../../../components/Tables/MuiCollapsibleTable";
import DataCard from "../../../../components/DataCard";
import WidgetSection from "../../../../components/WidgetSection";
import { useLocation, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import DoubleDataCard from "../../../../components/DoubleDataCard";
import sortByNumberDesc from "../../../../utils/sortByNumberDesc";
import { toast } from "sonner";

const ViewAvailability = () => {
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const [memberDetails, setMemberDetails] = useState({});
  const [imagePreview, setImagePreview] = useState(occupied);
  const [pendingImagePreview, setPendingImagePreview] = useState("");
  const [pendingImagePreviewFile, setPendingImagePreviewFile] = useState(null);
  const [occupiedImage] = useState(occupied);
  const [clearedImagePreview, setClearedImagePreview] = useState(cleared);
  const [pendingClearedImagePreview, setPendingClearedImagePreview] = useState("");
  const [pendingClearedImagePreviewFile, setPendingClearedImagePreviewFile] = useState(null);
  const [clearedImageOpen, setClearedImageOpen] = useState(false);
  const [tabIndex, setTabIndex] = useState(0);
  const currentMonthLabel = dayjs().format("MMM-YYYY");
  const handleTabChange = (newIndex) => {
    setTabIndex(newIndex);
  };
  const location = useLocation();
  const { location: encodedBuilding, unit: encodedUnitNo } = useParams();
  const building =
    location.state?.building || decodeURIComponent(encodedBuilding || "");
  const unitNo = location.state?.unitNo || decodeURIComponent(encodedUnitNo || "");
  // const { unitId, unitNo, building } = location.state;
  const unit = location.state?.unitId || "";
  // const params = new URLSearchParams(location.search);
  // const locationParam = params.get("location") || "Unknown Location";
  // console.log("locations param : ", location);
  // const floorParam = params.get("floor") || "Unknown Floor";
  const axios = useAxiosPrivate();
  const queryClient = useQueryClient();
  // const formatUnitDisplay = (unitNo, buildingName = "") => {
  //   const match = unitNo?.match(/^([\d]+)\(?([A-Za-z]*)\)?$/);
  //   if (!match) return `${unitNo || "N/A"} ${buildingName}`;
  //   const [_, number, letter] = match;
  //   return `${number}${letter ? ` - ${letter}` : ""}`;
  // };

  const handleViewDetails = (data) => {
    setOpenModal(true);
    setMemberDetails(data || {});
  };

  const {
    data: unitDetails = {},
    isLoading: isUnitsLoading,
    isFetching,
    error,
  } = useQuery({
    queryKey: ["unitDetails"],
    queryFn: async () => {
      const response = await axios.get("/api/sales/co-working-members", {
        params: { unitId: unit, active: true },
      });
      return response.data || {};
    },
    enabled: !!unit,
  });

 const { mutate: uploadImageMutation, isPending: isUploadingImage } = useMutation({
    mutationFn: async ({ file, imageType }) => {
      const formData = new FormData();
      formData.append("locationImage", file);
      formData.append("unitId", unit);
      formData.append("imageType", imageType);
      return axios.post("/api/company/upload-location-image", formData);
    },
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ["unitDetails"] });
      toast.success(`${variables?.imageType === "clearImage" ? "Clear" : "Occupied"} image uploaded successfully`);
      variables?.onSuccess?.();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to upload image");
    },
  });

  const totalOccupied = Number(unitDetails?.totalOccupiedDesks) || 0;
  const totalActualOccupied =
    unitDetails?.clientDetails?.reduce(
      (sum, item) => sum + (Number(item.occupiedDesks) || 0),
      0
    ) || 0;

  const totalDesks = Number(unitDetails?.totalDesks) || 0;
  const occupancyPercent = totalDesks
    ? ((totalActualOccupied / totalDesks) * 100).toFixed(0)
    : "0";

  const handleFileChange = (event) => {
    const file = event.target?.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
    setPendingImagePreview(imageUrl);
      setPendingImagePreviewFile(file);
    }
  };

  const handleClearedFileChange = (event) => {
    const file = event.target?.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
       setPendingClearedImagePreview(imageUrl);
      setPendingClearedImagePreviewFile(file);
    }
  };

  const handleOccupiedUpload = () => {
    if (!pendingImagePreview || !pendingImagePreviewFile) return;
    uploadImageMutation({
      file: pendingImagePreviewFile,
      imageType: "occupiedImage",
      onSuccess: () => {
        setImagePreview(pendingImagePreview);
        setImageOpen(false);
        setPendingImagePreview("");
        setPendingImagePreviewFile(null);
      },
    });
  };

  const handleClearUpload = () => {
    if (!pendingClearedImagePreview || !pendingClearedImagePreviewFile) return;
    uploadImageMutation({
      file: pendingClearedImagePreviewFile,
      imageType: "clearImage",
      onSuccess: () => {
        setClearedImagePreview(pendingClearedImagePreview);
        setClearedImageOpen(false);
        setPendingClearedImagePreview("");
        setPendingClearedImagePreviewFile(null);
      },
    });
  };

  const handleViewModal = (rowData) => {
    setViewDetails(rowData || {});
    setViewModalOpen(true);
  };

  if (isUnitsLoading) {
    return (
      <div className="h-screen">
        <Skeleton height="100%" width="100%" />
      </div>
    );
  }

  if (isUnitsLoading || isFetching) {
    return (
      <div className="h-[80vh] w-full min-w-0 p-4" aria-busy="true">
        <TableLoadingSkeleton />
      </div>
    );
  }

  if (!unitDetails || error) {
    return (
      <div className="h-screen flex justify-center items-center">
        No Data Available
      </div>
    );
  }

  const tableDataRaw = (unitDetails?.clientDetails || [])
    .filter((data) => Boolean(data?.client))
    .map((data) => ({
      client: data?.client || "-",
      occupiedDesks: data?.occupiedDesks || 0,
      occupancyPercent:
        totalOccupied > 0
          ? ((data?.occupiedDesks / totalOccupied) * 100).toFixed(0)
          : "0",
      memberDetails: data?.memberDetails || [],
    }));

  const tableData = sortByNumberDesc(tableDataRaw, "occupiedDesks").map(
    (item, index) => ({
      id: index + 1,
      ...item,
    })
  );

  return (
    <div className="p-4 flex flex-col gap-8">
      <TabLayout
        activeTabIndex={tabIndex}
        onTabChange={handleTabChange}
        tabs={[{ label: "Occupied" }, { label: "Clear" }]}
        containerClassName="p-0"
        contentClassName="hidden"
      />

      {tabIndex === 0 && (
        <div className="rounded-2xl border border-[#e3e9f1] bg-white p-4 text-center shadow-[0_6px_20px_rgba(15,23,42,0.06)]">
          <div
            onClick={() => setImageOpen(true)}
            className="h-[32rem] w-full cursor-pointer rounded-xl p-2"
          >
            <img
              src={unitDetails?.occupiedImage?.url || occupiedImage}
              alt="Occupied"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      )}

      {tabIndex === 1 && (
        <div className="rounded-2xl border border-[#e3e9f1] bg-white p-4 text-center shadow-[0_6px_20px_rgba(15,23,42,0.06)]">
          <div
            onClick={() => setClearedImageOpen(true)}
            className="h-[32rem] w-full cursor-pointer rounded-xl p-2"
          >
            <img
              src={unitDetails?.clearImage?.url || clearedImagePreview}
              alt="Clear"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      )}

      <WidgetSection layout={3} padding>
        <DoubleDataCard
          data={totalDesks}
          title="Total Desks"
          secondTitle="Total Occupancy %"
          secondData={"100%"}
          description={`Current Month : ${currentMonthLabel}`}
        />
        <DoubleDataCard
          data={totalActualOccupied}
          title="Occupied Desks"
          secondTitle="Occupancy %"
          secondData={occupancyPercent}
          description={`Current Month : ${currentMonthLabel}`}
        />
        <DoubleDataCard
          data={totalDesks - totalActualOccupied}
          title="Free Desks"
          secondTitle="Free Occupancy %"
          secondData={
            totalDesks
              ? (((totalDesks - totalActualOccupied) / totalDesks) * 100).toFixed(
                0
              )
              : "0"
          }
          description={`Current Month : ${currentMonthLabel}`}  
        />
      </WidgetSection>

      <AgTable
        tableTitle={`Occupancy details of ${building} - ${unitNo}`}
        titleDivider
        titleRightContent={
          <span className="inline-flex items-center rounded-lg border border-[#aec6fb] bg-[#dbe4ff] px-3 py-2 text-body font-pmedium uppercase text-[#274784]">
            TOTAL OCCUPIED : {totalOccupied}
          </span>
        }
        search
        searchAlignment="left"
        tableHeight={300}
        hideFilter={false}
        columns={[
          { field: "id", headerName: "Sr. No", flex: 1, minWidth: 90 },
          { field: "client", headerName: "Client Name", flex: 1, minWidth: 160 },
          { field: "occupiedDesks", headerName: "Occupied Desks", flex: 1, minWidth: 130 },
          {
            field: "occupancyPercent",
            headerName: "Occupied %",
            flex: 1,
            minWidth: 120,
            cellRenderer: (params) => `${params.value} %`,
          },
        ]}
        data={tableData}
        exportData
        exportButtonVariant="light"
      />

      <MuiModal
        open={openModal}
        title="Member Details"
        onClose={() => {
          setOpenModal(false);
          setMemberDetails({});
        }}
      >
        <div className="grid grid-cols-2 gap-8 px-2 pb-8 border-b-default border-borderGray">
          <div className="flex items-center justify-between">
            <span className="text-content">Member Name</span>
            <span className="text-content text-gray-500">
              {memberDetails?.member || "-"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-content">Date of Joining</span>
            <span className="text-content text-gray-500">
              {memberDetails?.date || "-"}
            </span>
          </div>
        </div>
      </MuiModal>

      {viewDetails && (
        <ViewDetailsModal
          open={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          data={{
            ...viewDetails,
            date: viewDetails?.date
              ? dayjs(
                new Date(viewDetails.date.split("-").reverse().join("-"))
              ).format("DD-MM-YYYY")
              : "-",
          }}
          title="member details"
          fields={[
            { label: "Member Name", key: "member" },
            { label: "Date Of Joining", key: "date" },
          ]}
        />
      )}

      <CommonManageModal
        open={imageOpen}
        mode="edit"
        onClose={() => {
          setImageOpen(false);
          setPendingImagePreview("");
          setPendingImagePreviewFile(null);
        }}
        title="Upload Occupied Space"
        headerIcon={MdUploadFile}
        sectionIcon={MdUploadFile}
        formSectionTitle="Upload New Image"
        formId="upload-occupied-image-form"
        onReset={() => {
          setPendingImagePreview("");
          setPendingImagePreviewFile(null);
        }}
        submitLabel="Upload"
        submitIcon={MdUploadFile}
        submitDisabled={!pendingImagePreviewFile || isUploadingImage}
        submitLoading={isUploadingImage}
        editWidthClass="w-[min(94vw,560px)]"
        editMaxWidth={560}
      >
        <form
          id="upload-occupied-image-form"
          onSubmit={(event) => {
            event.preventDefault();
            handleOccupiedUpload();
          }}
          className="flex flex-col items-center justify-center gap-4"
        >
          <label className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-[#cbd5e1] bg-[#f8fafc] p-6 transition-colors hover:border-[#0A2472] hover:bg-[#eff6ff]">
            <MdUploadFile className="text-4xl text-[#0A2472]" />
            <span className="text-sm text-slate-500">Click to upload</span>
            <input type="file" className="hidden" onChange={handleFileChange} />
          </label>
          {pendingImagePreview && (
            <img
              src={pendingImagePreview}
              alt="Occupied Preview"
              className="max-h-[28rem] w-full rounded-xl border border-[#e3e9f1] object-contain"
            />
          )}
        </form>
      </CommonManageModal>

      <CommonManageModal
        open={clearedImageOpen}
        mode="edit"
        onClose={() => {
          setClearedImageOpen(false);
          setPendingClearedImagePreview("");
          setPendingClearedImagePreviewFile(null);
        }}
        title="Upload Clear Space"
        headerIcon={MdUploadFile}
        sectionIcon={MdUploadFile}
        formSectionTitle="Upload New Image"
        formId="upload-clear-image-form"
        onReset={() => {
          setPendingClearedImagePreview("");
          setPendingClearedImagePreviewFile(null);
        }}
        submitLabel="Upload"
        submitIcon={MdUploadFile}
        submitDisabled={!pendingClearedImagePreviewFile || isUploadingImage}
        submitLoading={isUploadingImage}
        editWidthClass="w-[min(94vw,560px)]"
        editMaxWidth={560}
      >
        <form
          id="upload-clear-image-form"
          onSubmit={(event) => {
            event.preventDefault();
            handleClearUpload();
          }}
          className="flex flex-col items-center justify-center gap-4"
        >
          <label className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-[#cbd5e1] bg-[#f8fafc] p-6 transition-colors hover:border-[#0A2472] hover:bg-[#eff6ff]">
            <MdUploadFile className="text-4xl text-[#0A2472]" />
            <span className="text-sm text-slate-500">Click to upload</span>
            <input
              type="file"
              className="hidden"
              onChange={handleClearedFileChange}
            />
          </label>
          {pendingClearedImagePreview && (
            <img
              src={pendingClearedImagePreview}
              alt="Clear Preview"
              className="max-h-[28rem] w-full rounded-xl border border-[#e3e9f1] object-contain"
            />
          )}
        </form>
      </CommonManageModal>
    </div>
  );
};

export default ViewAvailability;
