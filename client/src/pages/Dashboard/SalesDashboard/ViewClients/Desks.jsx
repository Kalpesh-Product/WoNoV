import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import AgTable from "../../../../components/AgTable";
import clearImage from "../../../../assets/biznest/clear-seats.png";
import occupiedImage from "../../../../assets/biznest/occupied-seats.png";
import clientOccupied from "../../../../assets/biznest/occupancy/occupied-701.jpeg";
import clientClear from "../../../../assets/biznest/occupancy/clear-701.png";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import { IoIosArrowDown } from "react-icons/io";
import CommonManageModal from "../../../../components/Forms/CommonManageModal";
import { MdUploadFile } from "react-icons/md";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { setSelectedClient } from "../../../../redux/slices/clientSlice";

const Desks = () => {
  const navigate = useNavigate();
  const axios = useAxiosPrivate();
  const [expanded, setExpanded] = useState(0);
  const [imageOpen, setImageOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(occupiedImage);
  const selectedClient = useSelector((state) => state.client.selectedClient);
  const dispatch = useDispatch();
  const [imageType, setImageType] = useState("");

  const handleChange = (index) => (event, isExpanded) => {
    setExpanded(isExpanded ? index : false);
  };

  const { register, handleSubmit, setValue, reset } = useForm();

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    // setValue("unitImage", file);
    // if (file) {
    //   const imageUrl = URL.createObjectURL(file);
    //   setImagePreview(imageUrl);
    //   setSelectedFile(file);
    //}
    if (!file) return;

    if (!file.type?.startsWith("image/")) {
      toast.error("Only image files are allowed.");
      setValue("unitImage", null);
      setSelectedFile(null);
      return;
    }

    setValue("unitImage", file);
    const imageUrl = URL.createObjectURL(file);
    setImagePreview(imageUrl);
    setSelectedFile(file);
  };

  // 🧠 Derive seat data from selectedClient
  const rows = useMemo(() => {
    if (!selectedClient) return [];
    const occupiedSeats =
      selectedClient.members?.filter((member) => member?.isActive === true)
        .length ?? 0;
    const totalSeats =
      (selectedClient.openDesks ?? 0) + (selectedClient.cabinDesks ?? 0);

    return [
      {
        totalSeats,
        bookedSeats: occupiedSeats,
        remaining: totalSeats - occupiedSeats,
        occupancy: ((occupiedSeats / totalSeats) * 100).toFixed(0) || 0,
        availableSeats: 0,
      },
    ];
  }, [selectedClient]);

  const occupiedRoomImage =
    selectedClient?.occupiedImage?.imageUrl ||
    selectedClient?.occupiedImage?.url ||
    (typeof selectedClient?.occupiedImage === "string"
      ? selectedClient.occupiedImage
      : null) ||
    clientOccupied;

  console.log("Selected Client:", selectedClient);
  const currentRoomData = [
    {
      id: 1,
      title: "Occupied",
      image: occupiedRoomImage, // ✅ show occupied image instead of clear
      type: "occupiedImage", // ✅ update image type accordingly
    },
  ];

  const uploadRoomImage = async ({ file, imageType }) => {
    const formData = new FormData();
    formData.append("unitImage", file);
    formData.append("imageType", imageType);
    formData.append("clientId", selectedClient._id);

    const response = await axios.post(
      "/api/sales/upload-client-unit-image",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );

    return response.data;
  };

  const { mutate: uploadImage, isPending: isUploadPending } = useMutation({
    mutationKey: ["uploadImage"],
    mutationFn: uploadRoomImage,
    onSuccess: (data) => {
      const updatedImage = data?.unitImage?.[imageType];
      if (updatedImage && selectedClient) {
        dispatch(
          setSelectedClient({
            ...selectedClient,
            [imageType]: updatedImage,
          }),
        );
      }
      setImageOpen(false);
      setSelectedFile(null);
      setImagePreview(null);
      reset();
      toast.success(data.message);
    },
    //onError: (error) => toast.error(error.message),
    onError: (error) =>
      toast.error(
        error?.response?.data?.message || error.message || "Upload failed",
      ),
  });

  const onSubmit = () => {
    if (!selectedFile) {
      toast.error("Please select a file.");
      return;
    }

    uploadImage({
      file: selectedFile,
      imageType: imageType,
    });
  };

  return (
    <div className="w-full coworking-desks-page">
      <>
        {currentRoomData.map((item, index) => (
          <Accordion
            key={item.id}
            expanded={expanded === index}
            onChange={handleChange(index)}
            sx={{
              border: "1px solid #cbd5e1",
              borderRadius: "14px !important",
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
              overflow: "hidden",
              "&:before": { display: "none" },
              mb: 2,
            }}
          >
            <AccordionSummary
              expandIcon={<IoIosArrowDown />}
              sx={{ borderBottom: "1px solid #d1d5db" }}
            >
              <div className="p-2 w-full flex justify-between items-center">
                <span className="text-subtitle font-pmedium uppercase text-[#1E3D73]">{item.title}</span>
                <span className="text-subtitle font-pmedium text-[#1E3D73]">
                  {item.title === "Occupied"
                    ? rows[0]?.bookedSeats
                    : rows[0]?.availableSeats}
                </span>
              </div>
            </AccordionSummary>
            <AccordionDetails>
              <div className="w-full flex flex-col gap-4">
                <div className="flex h-[520px] min-h-[520px] items-center justify-center">
                  <img
                    className="h-full max-h-full w-[70%] object-contain cursor-pointer"
                    src={item.image}
                    alt="Image"
                    onClick={() => {
                      setImageType(item.type);
                      setImageOpen(true);
                    }}
                  />
                </div>
                <AgTable
                  containerClassName="visitor-team-members-table coworking-desks-table"
                  search
                  searchColumn="Email"
                  searchAlignment="left"
                  data={rows}
                  columns={[
                    { field: "totalSeats", headerName: "Total Seats", flex: 1 },
                    {
                      field: "bookedSeats",
                      headerName: "Occupied Seats",
                      flex: 1,
                    },
                    {
                      field: "remaining",
                      headerName: "Remaining Seats",
                      flex: 1,
                    },
                    { field: "occupancy", headerName: "Occupancy %" },
                  ]}
                  tableHeight={150}
                  exportData
                  exportButtonExternalStyles="!border-slate-200 !bg-white !text-[#0A2472] hover:!bg-slate-50"
                  rowHeight={46}
                  hideHeaderDivider
                />
              </div>
            </AccordionDetails>
          </Accordion>
        ))}
      </>

      <CommonManageModal
        open={imageOpen}
        onClose={() => setImageOpen(false)}
        title={`Upload ${imageType} space image`}
        mode="edit"
        formId="desk-image-upload-form"
        submitLabel="Upload"
        submitDisabled={!selectedFile || isUploadPending}
        onReset={() => {
          setSelectedFile(null);
          setImagePreview(null);
          reset();
        }}
        formSectionTitle="Upload Space Image"
        headerIcon={MdUploadFile}
        sectionIcon={MdUploadFile}
      >
        <form id="desk-image-upload-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col items-center justify-center gap-4 p-6">
            <span className="text-subtitle font-pmedium">Upload New Image</span>
            <label className="cursor-pointer flex flex-col items-center gap-2 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-100">
              <MdUploadFile className="text-4xl text-gray-500" />
              <span className="text-gray-500">Click to upload</span>
              <input
                {...register("unitImage")}
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
              />
            </label>
            {selectedFile && (
              <div className="flex flex-col gap-4">
                <div className="mt-4 h-[50%] w-full text-gray-700">
                  <img
                    src={imagePreview}
                    alt="preview"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            )}
          </div>
        </form>
      </CommonManageModal>
    </div>
  );
};

export default Desks;
