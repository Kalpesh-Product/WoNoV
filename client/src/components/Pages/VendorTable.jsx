import React, { useState } from "react";
import MuiModal from "../MuiModal";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import YearWiseTable from "../Tables/YearWiseTable";
import DetalisFormatted from "../DetalisFormatted";
import { useLocation, useNavigate } from "react-router-dom";
import usePageDepartment from "../../hooks/usePageDepartment";
import useBillingBuildingFilter from "../../hooks/useBillingBuildingFilter";
import { Chip } from "@mui/material";
import { Add } from "@mui/icons-material";
import humanDate from "../../utils/humanDateForamt";
import { Country, State } from "country-state-city";

const VENDOR_STATUS_TABS = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

const VendorTable = () => {
  const [openModal, setOpenModal] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [activeVendorStatus, setActiveVendorStatus] = useState("all");
  const department = usePageDepartment();
  const selectBillingRows = useBillingBuildingFilter();
  const location = useLocation();
  const navigate = useNavigate();
  const axios = useAxiosPrivate();

  const {
    data,
    isPending: isVendorFetchingPending,
    error,
  } = useQuery({
    queryKey: ["vendors", department?._id],
    enabled: !!department?._id,
    select: selectBillingRows,
    queryFn: async function () {
      const response = await axios.get(
        `/api/vendors/get-vendors/${department._id}`
      );

      return response.data;
    },
  });

  const vendorColumns = [
    {
      headerName: "Sr No",
      valueGetter: (params) => params.node.rowIndex + 1,
      width: 300,
    },
    { field: "vendorID", headerName: "Vendor ID", flex: 1 },
    {
      field: "vendorName",
      headerName: "Vendor Name",
      flex: 1,
      cellRenderer: (params) => {
        const isEmpty = params.value === "N/A";

        return !isEmpty ? (
          <span
            style={{
              color: "#1E3D73",
              textDecoration: "underline",
              cursor: "pointer",
            }}
            onClick={() => navigate(`${params.data.vendorName}`, { state: params.data })}
          >
            {params.value}
          </span>
        ) : (
          <span>{params.value}</span>
        );
      },
    },

    {
      field: "status",
      headerName: "Status",
      sort: "desc",
      flex: 1,
      cellRenderer: (params) => (
        <Chip
          label={params.value === "Inactive" ? "Inactive" : "Active"}
          color={params.value === "Inactive" ? "default" : "success"}
          size="small"
        />
      ),
    },
    {field: "email", headerName: "Email", flex: 1,hide: true},
     {field: "mobile", headerName: "Mobile", flex: 1,hide: true},
     {field: "address", headerName: "Address", flex: 1,hide: true},
     {field: "pinCode", headerName: "Pin Code", flex: 1,hide: true},
     {field: "panIdNo", headerName: "PAN ID No", flex: 1,hide: true},
     {field: "companyName", headerName: "Company Name", flex: 1,hide: true},
     {field: "country", headerName: "Country", flex: 1,hide: true},
     {field: "state", headerName: "State", flex: 1,hide: true},
     {field: "city", headerName: "City", flex: 1,hide: true},
     {field: "gstIn", headerName: "GSTIN", flex: 1,hide: true},
     {field: "partyType", headerName: "Party Type", flex: 1,hide: true},
     {field: "vendorType", headerName: "Type Of Vendor", flex: 1,hide: true},
     {field: "ifscCode", headerName: "IFSC Code", flex: 1,hide: true},
     {field: "bankName", headerName: "Bank Name", flex: 1,hide: true},
     {field: "branchName", headerName: "Branch Name", flex: 1,hide: true},
     {field: "nameOnAccount", headerName: "Name on Account", flex: 1,hide: true},
     {field: "accountNumber", headerName: "Account Number", flex: 1,hide: true},
     {field: "onboardingDate", headerName: "Onboarding Date", flex: 1,hide: true},
  ];
 const getCountryIsoCode = (countryValue) => {
    if (!countryValue) return "";
    const normalizedCountryValue = String(countryValue).trim();
    const normalizedCountryCode = normalizedCountryValue.toUpperCase();
    const match = Country.getAllCountries().find(
      (country) =>
        country.isoCode === normalizedCountryCode ||
        country.name.toLowerCase() === normalizedCountryValue.toLowerCase()
    );
    return match?.isoCode || "";
  };

  const getCountryName = (countryValue) => {
    const countryIsoCode = getCountryIsoCode(countryValue);
    if (!countryIsoCode) return countryValue;

    return (
      Country.getAllCountries().find(
        (country) => country.isoCode === countryIsoCode
      )?.name || countryValue
    );
  };

  const getStateName = (countryValue, stateValue) => {
    if (!stateValue) return stateValue;
    const countryIsoCode = getCountryIsoCode(countryValue);
    if (!countryIsoCode) return stateValue;
    const normalizedStateValue = String(stateValue).trim();
    const normalizedStateCode = normalizedStateValue.toUpperCase();

    return (
      State.getStatesOfCountry(countryIsoCode).find(
        (stateItem) =>
          stateItem.isoCode === normalizedStateCode ||
          stateItem.name.toLowerCase() === normalizedStateValue.toLowerCase()
      )?.name || stateValue
    );
  };

  const rows = isVendorFetchingPending
    ? []
    : data?.map((vendor, index) => ({
      id: index + 1,
      vendorMongoId: vendor._id,
      vendorID: vendor._id.slice(-4).toUpperCase(),
      vendorName: vendor.name
        ? vendor.name.includes("/")
          ? vendor.name.split("/").join("-")
          : vendor.name
        : "N/A",

      address: vendor.address,
      state: getStateName(vendor.country, vendor.state),
      stateCode: vendor.state,
      country: getCountryName(vendor.country),
      countryCode: vendor.country,
      partyType: vendor?.partyType,
      vendorType: vendor?.vendorType,
      status: vendor.status,
      departmentId: vendor.departmentId,
      company: vendor.company,
      email: vendor.email,
      mobile: vendor.mobile,
      companyName: vendor.companyName,
      onboardingDate: humanDate(vendor.onboardingDate),
      onboardingDateRaw: vendor.onboardingDate || null,
      city: vendor.city,
      pinCode: vendor.pinCode,
      panIdNo: vendor.panIdNo,
      gstIn: vendor.gstIn,
      ifscCode: vendor.ifscCode,
      bankName: vendor.bankName,
      branchName: vendor.branchName,
      nameOnAccount: vendor.nameOnAccount,
      accountNumber: vendor.accountNumber,
    })) || [];
  const filteredRows = rows.filter((vendor) => {
    const isInactive =
      String(vendor?.status || "").trim().toLowerCase() === "inactive";

    if (activeVendorStatus === "active") return !isInactive;
    if (activeVendorStatus === "inactive") return isInactive;
    return true;
  });
  const hasDashboardDataTabs = /\/app\/dashboard\/[^/]+\/data\/vendor(?:\/|$)/.test(
    location.pathname,
  );
  const isSalesVendorDataPage =
    /^\/app\/dashboard\/sales-dashboard\/[^/]+\/data\/?$/i.test(
      location.pathname,
    );

  return (
    // <div>
    //   <PageFrame>
    //     <AgTable
    //       search={true}
    //       searchColumn={"Vendor"}
    //       tableTitle={"List of Vendors"}
    //       data={rows}
    //       columns={vendorColumns}
    //       buttonTitle={"Add Vendor"}
    //       handleClick={() => navigate("vendor-onboard")}
    //     />
      <div
        className={`${hasDashboardDataTabs || isSalesVendorDataPage ? "" : "-mt-4"} flex flex-col gap-8`}
      >
      <div className="min-w-0 w-full max-w-full">
          <YearWiseTable
            containerClassName="meeting-reports-table book-meetings-table vendor-list-table"
            loading={isVendorFetchingPending}
            dateColumn="onboardingDate"
            search={true}
            tableTitle={"List of Vendors"}
            data={filteredRows}
            columns={vendorColumns}
            buttonTitle={"Add Vendor"}
            buttonIcon={Add}
            handleSubmit={() => navigate("vendor-onboard")}
            toolbarTabs={VENDOR_STATUS_TABS}
            activeToolbarTab={activeVendorStatus}
            onToolbarTabChange={setActiveVendorStatus}
            exportButtonVariant="light"
            showMeetingUtilityActions
            exportAllColumns
            rowHeight={46}
            hideHeaderDivider
          />
      </div>
      <MuiModal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setSelectedVendor(null);
        }}
        title="Vendor Details"
      >
        <div className="flex flex-col gap-3">
          <>
            <DetalisFormatted
              title="Vendor ID"
              detail={selectedVendor?.vendorID}
            />
            <DetalisFormatted
              title="Vendor Name"
              detail={selectedVendor?.vendorName}
            />
            <DetalisFormatted
              title="Address"
              detail={selectedVendor?.address}
            />
            <DetalisFormatted title="City" detail={selectedVendor?.city} />
            <DetalisFormatted title="State" detail={selectedVendor?.state} />
            <DetalisFormatted
              title="Country"
              detail={selectedVendor?.country}
            />
            <DetalisFormatted
              title="Pin Code"
              detail={selectedVendor?.pinCode}
            />
            <DetalisFormatted
              title="Party Type"
              detail={selectedVendor?.partyType}
            />
            <DetalisFormatted
              title="Type Of Vendor"
              detail={selectedVendor?.vendorType}
            />
            <DetalisFormatted title="Status" detail={selectedVendor?.status} />
            {/* <DetalisFormatted
              title="Department ID"
              detail={selectedVendor?.departmentId}
            />
            <DetalisFormatted
              title="Company ID"
              detail={selectedVendor?.company}
            /> */}
            <DetalisFormatted
              title="Company Name"
              detail={selectedVendor?.companyName}
            />
            <DetalisFormatted title="Email" detail={selectedVendor?.email} />
            <DetalisFormatted title="Mobile" detail={selectedVendor?.mobile} />
            <DetalisFormatted
              title="Onboarding Date"
              detail={selectedVendor?.onboardingDate}
            />
            <DetalisFormatted
              title="PAN ID No"
              detail={selectedVendor?.panIdNo}
            />
            <DetalisFormatted title="GSTIN" detail={selectedVendor?.gstIn} />
            <DetalisFormatted
              title="IFSC Code"
              detail={selectedVendor?.ifscCode}
            />
            <DetalisFormatted
              title="Bank Name"
              detail={selectedVendor?.bankName}
            />
            <DetalisFormatted
              title="Branch Name"
              detail={selectedVendor?.branchName}
            />
            <DetalisFormatted
              title="Name on Account"
              detail={selectedVendor?.nameOnAccount}
            />
            <DetalisFormatted
              title="Account Number"
              detail={selectedVendor?.accountNumber}
            />
          </>
        </div>
      </MuiModal>
    </div>
  );
};

export default VendorTable;
