import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton, TextField } from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { DetailLayout, DetailRow, DetailSection, FormActions } from "../../../../components/Forms/FormLayout";
import { LuBuilding2, LuFileText, LuPencil, LuUserRound, LuX } from "react-icons/lu";

const VisitorDetails = () => {
    const axios = useAxiosPrivate();
    const queryClient = useQueryClient();
    const { clientName } = useParams();
    const location = useLocation();
    const isOpenDeskView =
        location.pathname.includes("/open-desk/") ||
        location.pathname.includes("/clients/day-pass/");
    const [isEditing, setIsEditing] = useState(false);

    const { control, handleSubmit, reset } = useForm({
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            phoneNumber: "",
            purposeOfVisit: "",
            gender: "",
            gstNumber: "",
            panNumber: "",
            registeredClientCompany: "",
            brandName: "",
        },
    });

    const decodedClientName = useMemo(
        () => decodeURIComponent(clientName || ""),
        [clientName],
    );

    const { data: visitors = [], isLoading: isLoadingVisitors } = useQuery({
        queryKey: ["all-visitors", "all"],
        queryFn: async () => {
            const res = await axios.get("/api/visitors/fetch-visitors?query=all");
            return res.data;
        },
    });

    const currentVisitor = useMemo(() => {
        const normalizedName = decodedClientName.toLowerCase();
        const companyMatches = (v) => {
            const possibleNames = [
                v.visitorCompany,
                v.brandName,
                v.registeredClientCompany,
                v.email,
            ].map((n) => (n || "").toLowerCase());
            return possibleNames.includes(normalizedName);
        };

        const purposeMatchesView = (v) => {
            const purpose = (v.purposeOfVisit || "").trim().toLowerCase();
            if (isOpenDeskView) {
                return (
                    purpose.includes("day pass") || purpose.includes("day-pass")
                );
            }

            return purpose === "meeting room booking";
        };

        const matchingVisitors = visitors.filter(
            (v) => companyMatches(v) && purposeMatchesView(v),
        );

        if (matchingVisitors.length > 0) {
            return [...matchingVisitors].sort(
                (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
            )[0];
        }

        return visitors.find(companyMatches);
    }, [visitors, decodedClientName, isOpenDeskView]);

    useEffect(() => {
        reset({
            firstName: currentVisitor?.firstName || "",
            lastName: currentVisitor?.lastName || "",
            email: currentVisitor?.email || "",
            phoneNumber: currentVisitor?.phoneNumber || "",
            purposeOfVisit: currentVisitor?.purposeOfVisit || "",
            gender: currentVisitor?.gender || "",
            gstNumber: currentVisitor?.gstNumber || "",
            panNumber: currentVisitor?.panNumber || "",
            registeredClientCompany: currentVisitor?.registeredClientCompany || "",
            brandName: currentVisitor?.brandName || "",
        });
    }, [currentVisitor, reset]);

    const onSubmit = async (data) => {
        try {
            const updates = [];

            if (currentVisitor?._id) {
                updates.push(
                    axios.patch(`/api/visitors/update-visitor/${currentVisitor._id}`, {
                        firstName: data.firstName,
                        lastName: data.lastName,
                        email: data.email,
                        phoneNumber: data.phoneNumber,
                        purposeOfVisit: data.purposeOfVisit,
                        gender: data.gender,
                        gstNumber: data.gstNumber,
                        panNumber: data.panNumber,
                        registeredClientCompany: data.registeredClientCompany,
                        brandName: data.brandName,
                    }),
                );
            }

            await Promise.all(updates);

            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["all-visitors"] }),
            ]);

            setIsEditing(false);
            toast.success("Client details updated successfully");
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to update details");
        }
    };

    const renderDetailRow = (label, value) => (
        <DetailRow label={label} value={value || "N/A"} />
    );

    const renderEditableRow = (name, label) => (
        <Controller
            name={name}
            control={control}
            render={({ field }) => (
                <TextField {...field} label={label} size="small" fullWidth />
            )}
        />
    );

    const handleReset = () => {
        reset({
            firstName: currentVisitor?.firstName || "",
            lastName: currentVisitor?.lastName || "",
            email: currentVisitor?.email || "",
            phoneNumber: currentVisitor?.phoneNumber || "",
            purposeOfVisit: currentVisitor?.purposeOfVisit || "",
            gender: currentVisitor?.gender || "",
            gstNumber: currentVisitor?.gstNumber || "",
            panNumber: currentVisitor?.panNumber || "",
            registeredClientCompany: currentVisitor?.registeredClientCompany || "",
            brandName: currentVisitor?.brandName || "",
        });
    };

    const renderFileLink = (value) => {
        const fileUrl = value?.link || value?.url || value;
        if (!fileUrl) return "N/A";

        return (
            <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-primary underline break-all"
            >
                View File
            </a>
        );
    };

    if (isLoadingVisitors) {
        return (
            <div className="border-2 border-gray-200 p-4 rounded-md flex flex-col gap-4" aria-busy="true">
                <Skeleton variant="text" width="35%" height={36} />
                <div className="grid grid-cols-2 gap-4">
                    {Array.from({ length: 12 }, (_, index) => (
                        <Skeleton key={index} variant="rectangular" height={42} />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="vendor-detail-card-layout">
            <DetailLayout embedded hideHeader>
                <section className="shared-form-section vendor-details-heading-section">
                    <div className="shared-form-section-heading vendor-details-section-heading">
                        <span className="vendor-details-heading-icon" aria-hidden="true">
                            <LuUserRound size={18} />
                        </span>
                        <h2>Client Details</h2>
                        <button
                            type="button"
                            className="vendor-details-edit-button"
                            onClick={() => setIsEditing((prev) => !prev)}
                        >
                            {isEditing ? (
                                <LuX aria-hidden="true" />
                            ) : (
                                <LuPencil aria-hidden="true" />
                            )}
                            <span>{isEditing ? "Cancel" : "Edit"}</span>
                        </button>
                    </div>
                </section>
            <div className="shared-form-section-grid">

            <div className="client-details-scroll-area col-span-full h-[51vh] overflow-y-scroll pr-3">
                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-2 sm:grid-cols-1 md:grid-cols-2 gap-4">
                        <DetailSection title="Client Details" icon={LuUserRound}>
                            <div className={`${isEditing ? "grid grid-cols-1 md:grid-cols-2" : "grid grid-cols-1"} gap-4 p-4`}>
                                {isEditing
                                    ? renderEditableRow("firstName", "First Name")
                                    : renderDetailRow("First Name", currentVisitor?.firstName)}
                                {isEditing
                                    ? renderEditableRow("lastName", "Last Name")
                                    : renderDetailRow("Last Name", currentVisitor?.lastName)}
                                {isEditing
                                    ? renderEditableRow("email", "Email")
                                    : renderDetailRow("Email", currentVisitor?.email)}
                                {isEditing
                                    ? renderEditableRow("phoneNumber", "Phone Number")
                                    : renderDetailRow("Phone Number", currentVisitor?.phoneNumber)}
                                {isEditing
                                    ? renderEditableRow("purposeOfVisit", "Purpose of Visit")
                                    : renderDetailRow("Purpose of Visit", currentVisitor?.purposeOfVisit)}
                                {isEditing
                                    ? renderEditableRow("gender", "Gender")
                                    : renderDetailRow("Gender", currentVisitor?.gender)}
                                {isEditing
                                    ? renderEditableRow("gstNumber", "GST Number")
                                    : renderDetailRow("GST Number", currentVisitor?.gstNumber)}
                                {isEditing
                                    ? renderEditableRow("panNumber", "PAN Number")
                                    : renderDetailRow("PAN Number", currentVisitor?.panNumber)}
                            </div>
                        </DetailSection>

                        <DetailSection title="Company Details" icon={LuBuilding2}>
                            <div className={`${isEditing ? "grid grid-cols-1 md:grid-cols-2" : "grid grid-cols-1"} gap-4 p-4`}>
                                {isEditing
                                    ? renderEditableRow("registeredClientCompany", "Registered Client Company")
                                    : renderDetailRow(
                                        "Registered Client Company",
                                        currentVisitor?.registeredClientCompany,
                                    )}
                                {isEditing
                                    ? renderEditableRow("brandName", "Brand Name")
                                    : renderDetailRow("Brand Name", currentVisitor?.brandName)}
                            </div>
                        </DetailSection>

                        {!isEditing && (
                            <>
                                <DetailSection title="GST" icon={LuFileText}>
                                    <div className="p-4">
                                        {renderDetailRow("GST File", renderFileLink(currentVisitor?.gstFile))}
                                    </div>
                                </DetailSection>

                                <DetailSection title="Verification" icon={LuFileText}>
                                    <div className="p-4">
                                        {renderDetailRow("Verification File", renderFileLink(currentVisitor?.panFile))}
                                    </div>
                                </DetailSection>

                                <DetailSection title="Others" icon={LuFileText}>
                                    <div className="p-4">
                                        {renderDetailRow("Other File", renderFileLink(currentVisitor?.otherFile))}
                                    </div>
                                </DetailSection>
                            </>
                        )}
                    </div>

                    {isEditing && (
                        <FormActions
                            onReset={handleReset}
                            submitLabel="Submit"
                            align="center"
                            className="mt-4"
                        />
                    )}
                </form>
            </div>
            </div>
            </DetailLayout>
        </div>
    );
};

export default VisitorDetails;
