import {
  Autocomplete,
  Avatar,
  Button,
  Chip,
  MenuItem,
  Skeleton,
  TextField,
} from "@mui/material";
import React, { useState, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Country, State, City } from "country-state-city";
import { useLocation, useNavigate } from "react-router-dom";
import PrimaryButton from "../PrimaryButton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import useAuth from "../../hooks/useAuth";
import { MdBusiness } from "react-icons/md";
import { DetailLayout, DetailRow, DetailSection } from "../Forms/FormLayout";

const VENDOR_TYPE_MANAGER_DEPARTMENT_IDS = new Set([
  "67b2cf85b9b6ed5cedeb9a2e",
  "6798ba9de469e809084e2494",
]);
const canCreateVendorTypeOption = (user) => {
  const departments = Array.isArray(user?.departments) ? user.departments : [];
  const roles = [
    ...(Array.isArray(user?.role) ? user.role : []),
    ...(Array.isArray(user?.roles) ? user.roles : []),
  ];
  const normalize = (value) => String(value || "").trim().toLowerCase();

  return (
    departments.some((department) => {
      const departmentId = String(department?._id || department || "");
      const departmentName = normalize(
        department?.name || department?.departmentName,
      );
      return (
        VENDOR_TYPE_MANAGER_DEPARTMENT_IDS.has(departmentId) ||
        ["top management", "tech", "tech department"].includes(
          departmentName,
        )
      );
    }) ||
    roles.some((role) => {
      const roleTitle = normalize(role?.roleTitle || role?.name || role);
      return (
        roleTitle.includes("top management") ||
        roleTitle.includes("tech department")
      );
    })
  );
};

const ViewVendor = () => {
  const { auth } = useAuth();
  const canCreateVendorType = canCreateVendorTypeOption(auth?.user);
  const axios = useAxiosPrivate();
  const queryClient = useQueryClient();
  const initialValuesRef = React.useRef({});
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [vendorTypeOptions, setVendorTypeOptions] = useState([]);
  const [vendorTypeInput, setVendorTypeInput] = useState("");
  const { control, handleSubmit, reset, setValue, getValues } = useForm();

  const [isEditing, setIsEditing] = useState(false);
  const location = useLocation();
  const { state } = location;
  const navigate = useNavigate();

  const {
    data: savedVendorTypeOptions = [],
    isPending: isVendorTypeOptionsLoading,
  } = useQuery({
    queryKey: ["vendorTypeOptions"],
    queryFn: async () => {
      const response = await axios.get("/api/vendors/vendor-type-options");
      return response.data;
    },
  });

  useEffect(() => {
    setVendorTypeOptions(savedVendorTypeOptions);
  }, [savedVendorTypeOptions]);

  const { mutate: saveVendorTypeOption, isPending: isSavingVendorTypeOption } =
    useMutation({
      mutationFn: async (option) => {
        const response = await axios.post("/api/vendors/vendor-type-options", {
          option,
        });
        return response.data;
      },
      onSuccess: (data) => {
        setVendorTypeOptions(data.options);
        queryClient.setQueryData(["vendorTypeOptions"], data.options);
        toast.success(data.message);
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message ||
            error?.message ||
            "Failed to add vendor type",
        );
      },
    });

  const handleAddVendorType = (option = vendorTypeInput) => {
    if (!canCreateVendorType) return;

    const nextOption = String(option || "").trim();
    if (!nextOption) return;

    const existingOption = vendorTypeOptions.find(
      (item) => item.toLowerCase() === nextOption.toLowerCase(),
    );
    const selectedOption = existingOption || nextOption;

    if (!existingOption) {
      setVendorTypeOptions((options) =>
        [...options, nextOption].sort((first, second) =>
          first.localeCompare(second, undefined, { sensitivity: "base" }),
        ),
      );
      saveVendorTypeOption(nextOption);
    }

    setValue("vendorType", selectedOption, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setVendorTypeInput(selectedOption);
  };

  const { mutate: updateVendor, isPending } = useMutation({
    mutationFn: async (data) => {
      const response = await axios.patch(
        `/api/vendors/update-vendor/${data.vendorMongoId}`,
        {
          ...data,
        }
      );

      return response.data;
    },
    onSuccess: function (data) {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      navigate(-1);
    },
    onError: function (data) {
      toast.error(data.response.data.message);
    },
  });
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

  const getStateIsoCode = (countryIsoCode, stateValue) => {
    if (!countryIsoCode || !stateValue) return "";
    const normalizedStateValue = String(stateValue).trim();
    const normalizedStateCode = normalizedStateValue.toUpperCase();
    const match = State.getStatesOfCountry(countryIsoCode).find(
      (stateItem) =>
        stateItem.isoCode === normalizedStateCode ||
        stateItem.name.toLowerCase() === normalizedStateValue.toLowerCase()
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
    const countryIsoCode = getCountryIsoCode(countryValue);
    if (!countryIsoCode || !stateValue) return stateValue;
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

  useEffect(() => {
    if (state) {
      const normalizedCountry = getCountryIsoCode(
        state.countryCode || state.country
      );
      const normalizedState = getStateIsoCode(
        normalizedCountry,
        state.stateCode || state.state
      );

      const mapping = {
        vendorMongoId: state.vendorMongoId,
        vendorID: state.vendorID,
        vendorName: state.vendorName,
        address: state.address,
        state: getStateName(
          normalizedCountry || state.countryCode || state.country,
          normalizedState || state.stateCode || state.state
        ),
        city: state.city,
        country: getCountryName(
          normalizedCountry || state.countryCode || state.country
        ),
        pinCode: state.pinCode || state.address?.match(/\b\d{6}\b/)?.[0] || "",
        email: state.email,
        mobile: state.mobile,
        gstIn: state.gstIn || "N/A",
        gst: state.gstIn || "N/A",
        partyType: state.partyType,
        vendorType: state.vendorType || "",
        registrationType: "regular", // default/fallback
        company: state.company,
        companyName: state.companyName,
        departmentId: state.departmentId,
        panIdNo: state.panIdNo,
        onboardingDate: state.onboardingDate,
        status: state.status,
        bankName: state.bankName,
        branchName: state.branchName,
        ifscCode: state.ifscCode,
        nameOnAccount: state.nameOnAccount,
        accountNumber: state.accountNumber,
        id: state.id,
      };

      const statesList = normalizedCountry
        ? State.getStatesOfCountry(normalizedCountry)
        : [];
      const citiesList = normalizedCountry && normalizedState
        ? City.getCitiesOfState(normalizedCountry, normalizedState)
        : [];
      setStates(statesList);
      setCities(citiesList);
      setSelectedCountry(normalizedCountry || state.country);
      setSelectedState(normalizedState || state.state);
      setSelectedCity(state.city);
      setVendorTypeInput(state.vendorType || "");
      reset(mapping);
      initialValuesRef.current = mapping;
    }
  }, [reset, state]);

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const getUpdatedFields = (newData, originalData) => {
    const updated = {};
    const keyMap = {
      vendorName: "name",
    };
    for (const key in newData) {
      if (newData[key] !== originalData[key]) {
        const mappedKey = keyMap[key] || key;
        updated[mappedKey] = newData[key];
      }
    }
    return updated;
  };

  const onSubmit = (data) => {
    setIsEditing(false);
    const updatedFields = getUpdatedFields(data, initialValuesRef.current);

    updateVendor({ vendorMongoId: data.vendorMongoId, ...updatedFields });
  };

  // Fetch states when a country is selected
  const handleCountryChange = (countryCode) => {
    setSelectedCountry(countryCode);
    setStates(State.getStatesOfCountry(countryCode));
    setSelectedState("");
    setSelectedCity("");
    setCities([]);
    setValue("state", "");
    setValue("city", "");
  };
  const handleStateChange = (state) => {
    setSelectedState(state);
    setCities(City.getCitiesOfState(selectedCountry, state));
    setSelectedCity("");
    setValue("city", "");
  };

  const handleCityChange = (city) => {
    setSelectedCity(city);
    // setCities(City.getCitiesOfState(city));
  };

  const handleReset = () => {
    reset();
  };

  const mailingFields = [
    "vendorName",
    "email",
    "mobile",
    "address",
    "pinCode",
    "panIdNo",
    "status",
  ];

  const gstFields = ["gstIn"];

  const bankFields = [
    "ifscCode",
    "bankName",
    "branchName",
    "nameOnAccount",
    "accountNumber",
  ];

  const renderBankField = (fieldKey) => (
    <Controller
      key={fieldKey}
      name={fieldKey}
      control={control}
      render={({ field }) => (
        <TextField
          {...field}
          size="small"
          label={fieldKey
            .replace(/([A-Z])/g, " $1")
            .replace(/^./, (str) => str.toUpperCase())}
          InputLabelProps={{ shrink: true }}
          fullWidth
          className="vendor-edit-input"
        />
      )}
    />
  );

  const bankFormSection = (
    <section className="shared-form-section vendor-detail-edit-section vendor-bank-section">
      <div className="shared-form-section-heading">
        <h2>Bank Information</h2>
      </div>
      <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 p-4 ${isEditing ? "vendor-basic-edit-grid" : ""}`}>
        {bankFields.map((fieldKey) => (
          <div key={fieldKey}>{renderBankField(fieldKey)}</div>
        ))}
      </div>
    </section>
  );

  useEffect(() => {
    setCountries(Country.getAllCountries());
  }, []);

  if (!isEditing) {
    const displayValue = (value) =>
      value === null || value === undefined || value === "" ? "—" : value;
    const fieldLabel = (field) =>
      field
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (letter) => letter.toUpperCase());

    return (
      <div className="vendor-detail-card-layout">
        <DetailLayout
          embedded
          hideHeader
        >
        <section className="shared-form-section vendor-details-heading-section">
          <div className="shared-form-section-heading vendor-details-section-heading">
            <span className="vendor-details-heading-icon">
              <MdBusiness size={18} aria-hidden="true" />
            </span>
            <h2>Vendor Details</h2>
            <button
              type="button"
              className="vendor-details-edit-button"
              onClick={handleEditToggle}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                style={{ display: "block", flex: "0 0 auto" }}
              >
                <path
                  d="m15 5 4 4M4 20l4.5-1 11-11a2.12 2.12 0 0 0-3-3l-11 11L4 20ZM14 6l4 4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Edit</span>
            </button>
          </div>
        </section>
        <div className="shared-form-section-grid">
          <DetailSection title="Basic Information" icon={MdBusiness}>
            {[...mailingFields, "country", "state", "city"].map((field) => {
              const value =
                field === "country"
                  ? getCountryName(getValues(field))
                  : field === "state"
                    ? getStateName(getValues("country"), getValues(field))
                    : getValues(field);

              return (
                <DetailRow
                  key={field}
                  label={fieldLabel(field)}
                  value={displayValue(value)}
                />
              );
            })}
          </DetailSection>

          <div className="vendor-detail-edit-right-column">
          <DetailSection title="Other Information" icon={MdBusiness}>
            {gstFields.map((field) => (
              <DetailRow
                key={field}
                label={fieldLabel(field)}
                value={displayValue(getValues(field))}
              />
            ))}
            {[
              ["Party Type", getValues("partyType")],
              ["Type Of Vendor", getValues("vendorType")],
              ["Company Name", getValues("companyName")],
            ].map(([label, value]) => (
              <DetailRow key={label} label={label} value={displayValue(value)} />
            ))}
          </DetailSection>

          <DetailSection
            title="Bank Information"
            icon={MdBusiness}
          >
            {bankFields.map((field) => (
              <DetailRow
                key={field}
                label={fieldLabel(field)}
                value={displayValue(getValues(field))}
              />
            ))}
          </DetailSection>
          </div>
        </div>
        </DetailLayout>
      </div>
    );
  }

  return (
    <div className="vendor-details-page vendor-detail-card-layout vendor-detail-edit-layout min-w-0 w-full max-w-full">
      <div className="shared-form-shell">
        {/* <div>
          <span className="text-title text-primary font-pmedium">
            Vendor Details
          </span>
        </div>
        <div className="flex justify-between items-center">
          <div>
            <span className="text-subtitle font-pmedium text-primary"></span>
          </div>
          <div>
            <PrimaryButton handleSubmit={handleEditToggle} title={"Edit"} />
          </div>
        </div> */}

        {/* Header Row: Title & Button */}
        <section className="shared-form-section vendor-details-heading-section">
          <div className="shared-form-section-heading vendor-details-section-heading">
            <span className="vendor-details-heading-icon">
              <MdBusiness size={18} aria-hidden="true" />
            </span>
            <h2>Vendor Details</h2>
            <button type="button" className="vendor-details-edit-button" onClick={handleEditToggle}>
            {isEditing ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                style={{ display: "block", flex: "0 0 auto" }}
              >
                <path
                  d="m18 6-12 12M6 6l12 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                style={{ display: "block", flex: "0 0 auto" }}
              >
                <path
                  d="m15 5 4 4M4 20l4.5-1 11-11a2.12 2.12 0 0 0-3-3l-11 11L4 20ZM14 6l4 4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            <span>{isEditing ? "Cancel" : "Edit"}</span>
            </button>
          </div>
        </section>

        <div className="vendor-detail-edit-content">
          <div>
            <form onSubmit={handleSubmit(onSubmit)} className="shared-form">
              <div className="shared-form-section-grid vendor-detail-edit-grid">
                <div className="shared-form-section vendor-detail-edit-section">
                  <div className="shared-form-section-heading">
                    <h2>Basic Information</h2>
                  </div>

                  <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 p-4 ${isEditing ? "vendor-basic-edit-grid" : ""}`}>
                    {mailingFields.map((fieldKey) => (
                      <div key={fieldKey}>
                        {isEditing ? (
                          fieldKey === "status" ? (
                            <Controller
                              name={fieldKey}
                              control={control}
                              render={({ field }) => (
                                <TextField
                                  {...field}
                                  select
                                  size="small"
                                  label="Status"
                                  InputLabelProps={{ shrink: true }}
                                  fullWidth
                                  className="vendor-edit-input"
                                >
                                  <MenuItem value="Active">Active</MenuItem>
                                  <MenuItem value="Inactive">Inactive</MenuItem>
                                </TextField>
                              )}
                            />
                          ) : (
                            <Controller
                              name={fieldKey}
                              control={control}
                              render={({ field }) => (
                                <TextField
                                  {...field}
                                  size="small"
                                  label={
                                    {
                                      vendorName: "Vendor Name",
                                      email: "Email",
                                      mobile: "Mobile No",
                                      address: "Address",
                                      pinCode: "Pin Code",
                                      panIdNo: "PAN ID No",
                                    }[fieldKey] || fieldKey
                                      .replace(/([A-Z])/g, " $1")
                                      .replace(/^./, (str) => str.toUpperCase())
                                  }
                                  InputLabelProps={{ shrink: true }}
                                  fullWidth
                                  className="vendor-edit-input"
                                />
                              )}
                            />
                          )
                        ) : (
                          <div className="py-2 flex justify-between items-start gap-2">
                            <div className="w-[100%] justify-start flex">
                              <span className="font-pmedium text-gray-600 text-content">
                                {fieldKey
                                  .replace(/([A-Z])/g, " $1")
                                  .replace(/^./, (str) => str.toUpperCase())}
                              </span>
                            </div>
                            <div>
                              <span>:</span>
                            </div>
                            <div className="w-full">
                              <span className="text-gray-500">
                                {getValues(fieldKey)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {isEditing ? (
                      <>
                        {/* <Controller
                          name="country"
                          control={control}
                          defaultValue=""
                          render={({ field, fieldState: { error } }) => (
                            <TextField
                              {...field}
                              select
                              fullWidth
                              label={"Country"}
                              onChange={(e) => {
                                field.onChange(e);
                                handleCountryChange(e.target.value);
                              }}
                              size="small"
                              error={!!error}
                            >
                              <MenuItem value="">Select Country</MenuItem>
                              {countries.map((country) => (
                                <MenuItem
                                  key={country.isoCode}
                                  value={country.isoCode}
                                >
                                  {country.name}
                                </MenuItem>
                              ))}
                            </TextField>
                          )}
                        />
                        <Controller
                          name="state"
                          control={control}
                          defaultValue=""
                          render={({ field, fieldState: { error } }) => (
                            <TextField
                              {...field}
                              fullWidth
                              select
                              label="State"
                              onChange={(e) => {
                                field.onChange(e);
                                handleStateChange(e.target.value);
                              }}
                              size="small"
                              disabled={!selectedCountry}
                              error={!!error}
                            >
                              <MenuItem value="">Select State</MenuItem>
                              {states.map((state) => (
                                <MenuItem
                                  key={state.isoCode}
                                  value={state.isoCode}
                                >
                                  {state.name}
                                </MenuItem>
                              ))}
                            </TextField>
                          )}
                        /> */}
                         <Controller
                         name="country"
                         control={control}
                         defaultValue=""
                         rules={{ required: "Country is required" }}
                         render={({ field, fieldState: { error } }) => (
                           <TextField
                             {...field}
                             select
                             fullWidth
                             label="Country"
                             InputLabelProps={{ shrink: true }}
                             SelectProps={{ displayEmpty: true }}
                             className="vendor-edit-input"
                             onChange={(e) => {
                               const selectedCountryName = e.target.value;
                               const matchedCountry = countries.find(
                                 (country) => country.name === selectedCountryName
                               );
                               field.onChange(selectedCountryName);
                               handleCountryChange(matchedCountry?.isoCode || "");
                             }}
                             size="small"
                             error={!!error}
                           >
                             <MenuItem value="">Select Country</MenuItem>
                             {countries.map((country) => (
                               <MenuItem
                                 key={country.isoCode}
                                 value={country.name}>
                                 {country.name}
                               </MenuItem>
                             ))}
                           </TextField>
                         )}
                       />
                       <Controller
                         name="state"
                         control={control}
                         defaultValue=""
                         rules={{ required: "State is required" }}
                         render={({ field, fieldState: { error } }) => (
                           <TextField
                             {...field}
                             select
                             fullWidth
                           label="State"
                           InputLabelProps={{ shrink: true }}
                           SelectProps={{ displayEmpty: true }}
                           className="vendor-edit-input"
                             onChange={(e) => {
                               const selectedStateName = e.target.value;
                               const matchedState = states.find(
                                 (state) => state.name === selectedStateName
                               );
                               field.onChange(selectedStateName);
                               handleStateChange(matchedState?.isoCode || "");
                             }}
                             size="small"
                             disabled={!selectedCountry}
                             error={!!error}
                           >
                             <MenuItem value="">Select State</MenuItem>
                             {states.map((state) => (
                               <MenuItem key={state.isoCode} value={state.name}>
                                 {state.name}
                               </MenuItem>
                             ))}
                           </TextField>
                         )}
                       />
                        <Controller
                          name="city"
                          control={control}
                          defaultValue=""
                          render={({ field, fieldState: { error } }) => (
                            <TextField
                              {...field}
                              fullWidth
                              select
                              label="City"
                              InputLabelProps={{ shrink: true }}
                              SelectProps={{ displayEmpty: true }}
                              className="vendor-edit-input"
                              onChange={(e) => {
                                field.onChange(e);

                                handleCityChange(e.target.value);
                              }}
                              size="small"
                              disabled={!selectedState}
                              error={!!error}
                            >
                              <MenuItem value="">Select City</MenuItem>
                              {cities.map((city) => (
                                <MenuItem key={city.isoCode} value={city.name}>
                                  {city.name}
                                </MenuItem>
                              ))}
                            </TextField>
                          )}
                        />
                      </>
                    ) : (
                      ["country", "state", "city"].map((fieldKey) => (
                        <div className="py-2 flex justify-between items-start gap-2">
                          <div className="w-[100%] justify-start flex">
                            <span className="font-pmedium text-gray-600 text-content">
                              {fieldKey
                                .replace(/([A-Z])/g, " $1")
                                .replace(/^./, (str) => str.toUpperCase())}
                            </span>
                          </div>
                          <div>
                            <span>:</span>
                          </div>
                          <div className="w-full">
                            <span className="text-gray-500">
                              {/* {getValues(fieldKey)} */}
                               {fieldKey === "country"
                                ? getCountryName(getValues("country"))
                                : fieldKey === "state"
                                  ? getStateName(
                                      getValues("country"),
                                      getValues("state")
                                    )
                                  : getValues(fieldKey)}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                    </div>
                  </div>

                <div className="vendor-detail-edit-right-column">
                <div className="shared-form-section vendor-detail-edit-section">
                  <div className="shared-form-section-heading">
                    <h2>Other Information</h2>
                  </div>

                  <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 p-4 ${isEditing ? "vendor-basic-edit-grid" : ""}`}>
                    {gstFields.map((fieldKey) => (
                      <div key={fieldKey}>
                        {isEditing ? (
                          <Controller
                            name={fieldKey}
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                size="small"
                                label={fieldKey
                                  .replace(/([A-Z])/g, " $1")
                                  .replace(/^./, (str) => str.toUpperCase())}
                                InputLabelProps={{ shrink: true }}
                                fullWidth
                                className="vendor-edit-input"
                              />
                            )}
                          />
                        ) : (
                          <div className="py-2 flex justify-between items-start gap-2">
                            <div className="w-[35%] justify-start flex">
                              <span className="font-pmedium text-gray-600 text-content">
                                {fieldKey
                                  .replace(/([A-Z])/g, " $1")
                                  .replace(/^./, (str) => str.toUpperCase())}
                              </span>
                            </div>
                            <div>
                              <span>:</span>
                            </div>
                            <div className="w-full">
                              <span className="text-gray-500">
                                {getValues(fieldKey)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                      {isEditing ? (
                        <>
                          <Controller
                            name="partyType"
                            control={control}
                            defaultValue=""
                            rules={{ required: "Party Type is required" }}
                            render={({ field, fieldState: { error } }) => (
                              <TextField
                                {...field}
                                size="small"
                                select
                                label="Party Type"
                                InputLabelProps={{ shrink: true }}
                                SelectProps={{ displayEmpty: true }}
                                className="vendor-edit-input"
                                error={!!error}
                              >
                                <MenuItem value="" disabled>
                                  Select Party Type
                                </MenuItem>
                                <MenuItem value="Domestic">Domestic</MenuItem>
                                <MenuItem value="International">
                                  International
                                </MenuItem>
                              </TextField>
                            )}
                          />
                          <Controller
                            name="vendorType"
                            control={control}
                            defaultValue=""
                            render={({ field }) => (
                              <Autocomplete
                                freeSolo={canCreateVendorType}
                                selectOnFocus
                                clearOnBlur={false}
                                handleHomeEndKeys
                                options={vendorTypeOptions}
                                value={field.value || null}
                                inputValue={vendorTypeInput}
                                loading={isSavingVendorTypeOption}
                                onInputChange={(_event, value, reason) => {
                                  if (reason !== "reset") {
                                    setVendorTypeInput(value);
                                  }
                                }}
                                onChange={(_event, value) => {
                                  if (value && typeof value === "object") {
                                    handleAddVendorType(value.inputValue);
                                    return;
                                  }

                                  if (
                                    value &&
                                    !vendorTypeOptions.some(
                                      (option) =>
                                        option.toLowerCase() ===
                                        value.toLowerCase(),
                                    )
                                  ) {
                                    handleAddVendorType(value);
                                    return;
                                  }

                                  field.onChange(value || "");
                                  setVendorTypeInput(value || "");
                                }}
                                filterOptions={(options, params) => {
                                  const typedValue = params.inputValue.trim();
                                  const filteredOptions = options.filter(
                                    (option) =>
                                      option
                                        .toLowerCase()
                                        .includes(typedValue.toLowerCase()),
                                  );
                                  const alreadyExists = options.some(
                                    (option) =>
                                      option.toLowerCase() ===
                                      typedValue.toLowerCase(),
                                  );

                                  if (
                                    canCreateVendorType &&
                                    typedValue &&
                                    !alreadyExists
                                  ) {
                                    filteredOptions.push({
                                      inputValue: typedValue,
                                      label: `+ Add "${typedValue}"`,
                                    });
                                  }

                                  return filteredOptions;
                                }}
                                getOptionLabel={(option) =>
                                  typeof option === "string"
                                    ? option
                                    : option.label || ""
                                }
                                renderOption={(props, option) => (
                                  <li
                                    {...props}
                                    key={option.inputValue || option}
                                  >
                                    {typeof option === "string" ? (
                                      option
                                    ) : (
                                      <span className="w-full px-1 py-1 text-sm font-pmedium text-[#1E3D73]">
                                        {option.label}
                                      </span>
                                    )}
                                  </li>
                                )}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    size="small"
                                    label="Type Of Vendor"
                                    InputLabelProps={{ shrink: true }}
                                    className="vendor-edit-input"
                                    placeholder={
                                      canCreateVendorType
                                        ? "Select or Add Vendor Type"
                                        : "Select Vendor Type"
                                    }
                                    InputProps={{
                                      ...params.InputProps,
                                      startAdornment:
                                        isVendorTypeOptionsLoading ? (
                                          <Skeleton
                                            variant="text"
                                            width={80}
                                            height={20}
                                            aria-busy="true"
                                          />
                                        ) : (
                                          params.InputProps.startAdornment
                                        ),
                                    }}
                                  />
                                )}
                              />
                            )}
                          />
                          <Controller
                            name="companyName"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                size="small"
                                label="Company Name"
                                InputLabelProps={{ shrink: true }}
                                fullWidth
                                className="vendor-edit-input"
                              />
                            )}
                          />
                        </>
                      ) : (
                        <>
                          {[
                            ["Party Type", getValues("partyType")],
                            ["Type Of Vendor", getValues("vendorType")],
                            ["Company Name", getValues("companyName")],
                          ].map(([label, value]) => (
                            <div
                              className="py-2 flex justify-between items-start gap-2"
                              key={label}
                            >
                              <div className="w-[35%] font-pmedium text-gray-600 text-content">
                                {label}
                              </div>
                              <div>:</div>
                              <div className="w-full text-gray-500">
                                {value || "N/A"}
                              </div>
                            </div>
                          ))}
                        </>
                      )}
                  </div>

                </div>
                {bankFormSection}
                </div>
              </div>
              <div className="vendor-form-actions">
                <button
                  type="button"
                  className="vendor-form-reset-button"
                  onClick={handleReset}
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M3 12a9 9 0 1 0 2.64-6.36L3 8m0-5v5h5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Reset</span>
                </button>
                <button type="submit" className="vendor-form-submit-button">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                    <path
                      d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Submit</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewVendor;
