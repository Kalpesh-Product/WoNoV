import { useCallback, useEffect, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  TextField,
  MenuItem,
  Avatar,
  CircularProgress,
  FormControl,
  Dialog,
  Menu,
} from "@mui/material";
import { Country, State, City } from "country-state-city";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import useAuth from "../../hooks/useAuth";
import { toast } from "sonner";
import PageFrame from "../../components/Pages/PageFrame";
import PrimaryButton from "../../components/PrimaryButton";
import {
  FormSection,
  FormActions,
} from "../../components/Forms/FormLayout";
import {
  MdEmail,
  MdPhone,
  MdBusiness,
  MdOutlineLocationOn,
  MdOutlinePerson,
  MdAccountBalance,
  MdWorkOutline,
  MdVerifiedUser,
  MdAddAPhoto,
  MdVisibility,
  MdCameraAlt,
  MdFolderOpen,
  MdDeleteOutline,
  MdOutlineClose,
} from "react-icons/md";
import ProfilePhotoCameraDialog from "./ProfilePhotoCameraDialog";
import ProfilePhotoCropDialog from "./ProfilePhotoCropDialog";
import {
  isAlphanumeric,
  isValidEmail,
  isValidPhoneNumber,
  isValidPinCode,
} from "../../utils/validators";

const NAVY = "#1E3D73";

const PERSONAL_INFO_FIELDS = [
  "firstName",
  "middleName",
  "lastName",
  "gender",
  "dob",
  "mobilePhone",
  "fatherName",
  "motherName",
  "maritalStatus",
  "country",
  "state",
  "city",
  "emergencyPhone",
  "addressLine1",
  "addressLine2",
  "pinCode",
];

const UserDetails = () => {
  const axios = useAxiosPrivate();
  const { auth, setAuth } = useAuth();
  const queryClient = useQueryClient();
  const [editMode, setEditMode] = useState(false);
  const empId = auth?.user?.empId ?? "";

  const photoInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [photoMenuAnchor, setPhotoMenuAnchor] = useState(null);
  const [viewPhotoOpen, setViewPhotoOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cropPhoto, setCropPhoto] = useState(null);
  const profilePhotoUrl = previewUrl || auth?.user?.profilePicture?.url;

  const handleUpload = async (photoFile) => {
    if (!photoFile) return;
    setUploading(true);

    const formData = new FormData();
    formData.append("profilePic", photoFile);

    try {
      const response = await axios.patch(
        `/api/users/update-single-user/${auth.user._id}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      toast.success("Profile Image uploaded successfully!");
      setPreviewUrl(response.data.profilePicture?.url || null);
      setAuth((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          profilePicture:
            response.data.profilePicture || prev.user?.profilePicture,
        },
      }));
      queryClient.invalidateQueries({ queryKey: ["userDetails"] });
      return true;
    } catch (error) {
      console.error("Upload Error:", error);
      toast.error(error.response?.data?.message || "Failed to upload image.");
      return false;
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    event.target.value = "";
    if (selectedFile) setCropPhoto({ file: selectedFile, source: "upload" });
  };

  const handleRemovePhoto = async () => {
    setPhotoMenuAnchor(null);
    setUploading(true);
    try {
      const response = await axios.patch(
        `/api/users/update-single-user/${auth.user._id}`,
        { removeProfilePicture: true },
      );
      setPreviewUrl(null);
      setAuth((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          profilePicture: response.data.profilePicture || { id: "", url: "" },
        },
      }));
      queryClient.invalidateQueries({ queryKey: ["userDetails"] });
      toast.success("Profile photo removed.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove profile photo.");
    } finally {
      setUploading(false);
    }
  };

  const { data: userDetails, isLoading } = useQuery({
    queryKey: ["userDetails"],
    queryFn: async () => {
      const res = await axios.get(`/api/users/fetch-single-user/${empId}`);
      return res.data;
    },
  });

  const user = {
    name: `${auth?.user?.firstName ?? ""} ${auth?.user?.lastName ?? ""}`.trim(),
    email: auth?.user?.email,
    designation: auth?.user?.designation,
    department:
      auth.user.departments?.map((department) => department?.name).join(", ") ||
      "",
    status: true,
    avatarColor: NAVY,
    workLocation:
      userDetails?.workLocation?.unitName ||
      userDetails?.workLocation?.unitNo ||
      userDetails?.workLocation?.building?.buildingName ||
      userDetails?.workLocation ||
      "",
  };

  const { control, handleSubmit, reset, setValue, watch } = useForm({
    mode: "onChange",
    defaultValues: {},
  });

  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const selectedCountry = watch("country");
  const selectedState = watch("state");

  const getCountryIsoCode = useCallback((countryValue) => {
    if (!countryValue) return "";
    const normalizedCountryValue = String(countryValue).trim();
    const normalizedCountryCode = normalizedCountryValue.toUpperCase();
    const match = Country.getAllCountries().find(
      (country) =>
        country.isoCode === normalizedCountryCode ||
        country.name.toLowerCase() === normalizedCountryValue.toLowerCase()
    );
    return match?.isoCode || "";
  }, []);

  const getStateIsoCode = useCallback((countryIsoCode, stateValue) => {
    if (!countryIsoCode || !stateValue) return "";
    const normalizedStateValue = String(stateValue).trim();
    const normalizedStateCode = normalizedStateValue.toUpperCase();
    const match = State.getStatesOfCountry(countryIsoCode).find(
      (stateItem) =>
        stateItem.isoCode === normalizedStateCode ||
        stateItem.name.toLowerCase() === normalizedStateValue.toLowerCase()
    );
    return match?.isoCode || "";
  }, []);

  const getCountryName = useCallback(
    (countryValue) => {
      const countryIsoCode = getCountryIsoCode(countryValue);
      if (!countryIsoCode) return countryValue;

      return (
        Country.getAllCountries().find(
          (country) => country.isoCode === countryIsoCode
        )?.name || countryValue
      );
    },
    [getCountryIsoCode]
  );

  const getStateName = useCallback(
    (countryValue, stateValue) => {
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
    },
    [getCountryIsoCode]
  );

  useEffect(() => {
    setCountries(Country.getAllCountries());
  }, []);

  const getNormalizedUserDetails = useCallback(
    (details) => {
      if (!details) return {};

      const normalizedCountry = getCountryIsoCode(details.country);
      const normalizedState = getStateIsoCode(normalizedCountry, details.state);

      setStates(
        normalizedCountry ? State.getStatesOfCountry(normalizedCountry) : []
      );
      setCities(
        normalizedCountry && normalizedState
          ? City.getCitiesOfState(normalizedCountry, normalizedState)
          : []
      );

      return {
        ...details,
        country: normalizedCountry || details.country || "",
        state: normalizedState || details.state || "",
        city: details.city || "",
      };
    },
    [getCountryIsoCode, getStateIsoCode]
  );

  useEffect(() => {
    if (userDetails) {
      reset(getNormalizedUserDetails(userDetails));
    }
  }, [getNormalizedUserDetails, userDetails, reset]);

  useEffect(() => {
    if (!selectedCountry) {
      setStates([]);
      setCities([]);
      return;
    }
    setStates(State.getStatesOfCountry(selectedCountry));
  }, [selectedCountry]);

  useEffect(() => {
    if (!selectedCountry || !selectedState) {
      setCities([]);
      return;
    }
    setCities(City.getCitiesOfState(selectedCountry, selectedState));
  }, [selectedCountry, selectedState]);

  const mutation = useMutation({
    mutationFn: async (updatedData) => {
      const userId = auth?.user?._id;
      if (!userId)
        throw new Error("Please sign in again before updating your profile.");
      return axios.patch(`/api/users/update-single-user/${userId}`, updatedData);
    },
    onSuccess: (response, variables) => {
      toast.success(
        response?.data?.message || "User details updated successfully!"
      );
      setEditMode(false);
      setAuth((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          firstName: variables?.firstName || prev.user?.firstName,
          middleName: variables?.middleName || prev.user?.middleName,
          lastName: variables?.lastName || prev.user?.lastName,
          phone: variables?.phone || prev.user?.phone,
          email: variables?.email || prev.user?.email,
          gender: variables?.gender || prev.user?.gender,
          dateOfBirth: variables?.dateOfBirth || prev.user?.dateOfBirth,
        },
      }));
      queryClient.invalidateQueries({ queryKey: ["userDetails"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update user details");
    },
  });

  const onSubmit = (data) => {
    const payload = {
      firstName: data.firstName,
      middleName: data.middleName,
      lastName: data.lastName,
      gender: data.gender,
      phone: data.mobilePhone,
      email: data.email,
      homeAddress: {
        addressLine1: data.addressLine1,
        addressLine2: data.addressLine2,
        country: getCountryName(data.country),
        state: getStateName(data.country, data.state),
        city: data.city,
        pinCode: data.pinCode,
      },
      bankInformation: {
        bankName: data.bankName,
        bankIFSC: data.bankIfsc,
        branchName: data.branchName,
        nameOnAccount: data.nameOnAccount,
        accountNumber: data.accountNumber,
      },
      panAadhaarDetails: {
        aadhaarId: data.aadhaarID,
        pan: data.pan,
        pfUAN: data.pfUan,
        pfAccountNumber: data.pfAccountNumber,
        esiAccountNumber: data.esiAccountNumber,
      },
      familyInformation: {
        fatherName: data.fatherName,
        motherName: data.motherName,
        maritalStatus: data.maritalStatus,
        emergencyPhone: data.emergencyPhone,
      },
    };

    if (data.dob) {
      payload.dateOfBirth = dayjs(data.dob).toDate();
    }

    mutation.mutate(payload);
  };

  if (isLoading || !userDetails)
    return (
      <div className="h-72 grid place-items-center">
        <CircularProgress sx={{ color: NAVY }} />
      </div>
    );

  const fields = [
    { name: "firstName", label: "First Name", disabled: false },
    { name: "middleName", label: "Middle Name", disabled: false },
    { name: "lastName", label: "Last Name", disabled: false },
    {
      name: "gender",
      label: "Gender",
      type: "select",
      options: ["Male", "Female", "Other"],
      disabled: false,
    },
    { name: "dob", label: "Date of Birth", type: "date", disabled: false },
    { name: "employeeID", label: "Employee ID", disabled: true },
    { name: "mobilePhone", label: "Mobile", disabled: false },
    { name: "startDate", label: "Start Date", type: "date", disabled: true },
    { name: "workLocation", label: "Work Location", disabled: true },
    { name: "employeeType", label: "Employee Type", disabled: true },
    { name: "departments", label: "Department", disabled: true },
    { name: "role", label: "Role", disabled: true },
    { name: "reportsTo", label: "Reports To", disabled: true },
    { name: "jobTitle", label: "Job Title", disabled: true },
    { name: "jobDescription", label: "Job Description", disabled: true },
    { name: "shift", label: "Shift", disabled: true },
    {
      name: "workSchedulePolicy",
      label: "Work Schedule Policy",
      disabled: true,
    },
    { name: "attendanceSource", label: "Attendance Source", disabled: true },
    { name: "leavePolicy", label: "Leave Policy", disabled: true },
    { name: "holidayPolicy", label: "Holiday Policy", disabled: true },
    { name: "aadhaarID", label: "Aadhaar ID", disabled: false },
    { name: "pan", label: "PAN", disabled: false },
    { name: "pfUan", label: "PF UAN", disabled: false },
    { name: "pfAccountNumber", label: "PF Account No", disabled: false },
    { name: "esiAccountNumber", label: "ESI Account No", disabled: false },
    { name: "bankName", label: "Bank Name", disabled: false },
    { name: "bankIfsc", label: "Bank IFSC", disabled: false },
    { name: "branchName", label: "Branch Name", disabled: false },
    { name: "nameOnAccount", label: "Name of Account", disabled: false },
    { name: "accountNumber", label: "Account Number", disabled: false },
    { name: "addressLine1", label: "Address Line 1", disabled: false },
    { name: "addressLine2", label: "Address Line 2", disabled: false },
    { name: "state", label: "State", type: "location-select", disabled: false },
    { name: "city", label: "City", type: "location-select", disabled: false },
    {
      name: "country",
      label: "Country",
      type: "location-select",
      disabled: false,
    },
    { name: "pinCode", label: "Pincode", disabled: false },
    { name: "fatherName", label: "Father’s Name", disabled: false },
    { name: "motherName", label: "Mother’s Name", disabled: false },
    {
      name: "maritalStatus",
      label: "Marital Status",
      type: "select",
      options: ["Yes", "No"],
      disabled: false,
    },
    { name: "emergencyPhone", label: "Emergency Number", disabled: false },
    {
      name: "includeInPayroll",
      label: "Include In Payroll",
      type: "select",
      options: ["Yes", "No"],
      disabled: true,
    },
    { name: "payrollBatch", label: "Payroll Batch", disabled: true },
    {
      name: "professionalTaxExemption",
      label: "Professional Tax Exemption",
      type: "select",
      options: ["Yes", "No"],
      disabled: true,
    },
    {
      name: "includePF",
      label: "Include PF",
      type: "select",
      options: ["Yes", "No"],
      disabled: true,
    },
    {
      name: "pFContributionRate",
      label: "PF Contribution Rate",
      disabled: true,
    },
    { name: "employeePF", label: "Employee PF", disabled: true },
    { name: "employerPf", label: "Employer PF", disabled: true },
    {
      name: "includeEsi",
      label: "Include ESI",
      type: "select",
      options: ["Yes", "No"],
      disabled: true,
    },
    { name: "esiContribution", label: "ESI Contribution", disabled: true },
    { name: "hraType", label: "HRA", disabled: true },
    {
      name: "tdsCalculationBasedOn",
      label: "TDS Calculation Based On",
      disabled: true,
    },
    { name: "incomeTaxRegime", label: "Income Tax Regime", disabled: true },
  ];

  const otherSections = [
    {
      title: "Bank Details",
      icon: MdAccountBalance,
      fields: [
        "pfAccountNumber",
        "esiAccountNumber",
        "pfUan",
        "bankName",
        "accountNumber",
        "branchName",
        "nameOnAccount",
        "bankIfsc",
        "pan",
      ],
    },
    {
      title: "Work Details",
      icon: MdWorkOutline,
      fields: [
        "employeeID",
        "startDate",
        "workLocation",
        "employeeType",
        "departments",
        "role",
        "reportsTo",
        "jobTitle",
        "jobDescription",
        "workSchedulePolicy",
        "attendanceSource",
      ],
    },
    {
      title: "Payroll & Verifications",
      icon: MdVerifiedUser,
      fields: [
        "includeInPayroll",
        "payrollBatch",
        "professionalTaxExemption",
        "includePF",
        "pFContributionRate",
        "employeePF",
        "employerPf",
        "includeEsi",
        "esiContribution",
        "hraType",
        "tdsCalculationBasedOn",
        "incomeTaxRegime",
        "leavePolicy",
        "holidayPolicy",
      ],
    },
  ];

  const renderField = (fieldName) => {
    const fieldConfig = fields.find((f) => f.name === fieldName);
    if (!fieldConfig) return null;

    const {
      name,
      label,
      type,
      options,
      disabled: fieldDisabled,
    } = fieldConfig;
    const value = userDetails?.[name] ?? "";
    const isURL = typeof value === "string" && value.startsWith("http");

    // Determine final disabled state
    const isEditable = editMode && !fieldDisabled;

    let controlNode = null;

    if (type === "location-select") {
      controlNode = isEditable ? (
        <FormControl fullWidth>
          <Controller
            name={name}
            control={control}
            rules={{ required: `${label} is required` }}
            render={({ field, fieldState: { error } }) => (
              <TextField
                size="small"
                select
                {...field}
                label={label}
                disabled={
                  (name === "state" && !selectedCountry) ||
                  (name === "city" && (!selectedCountry || !selectedState))
                }
                error={!!error}
                helperText={error?.message}
                onChange={(event) => {
                  const selectedValue = event.target.value;
                  field.onChange(selectedValue);

                  if (name === "country") {
                    setValue("state", "");
                    setValue("city", "");
                  }

                  if (name === "state") {
                    setValue("city", "");
                  }
                }}
              >
                <MenuItem value="">{`Select ${label}`}</MenuItem>
                {(name === "country"
                  ? countries.map((country) => ({
                      value: country.isoCode,
                      label: country.name,
                    }))
                  : name === "state"
                  ? states.map((stateOption) => ({
                      value: stateOption.isoCode,
                      label: stateOption.name,
                    }))
                  : cities.map((cityOption) => ({
                      value: cityOption.name,
                      label: cityOption.name,
                    }))
                ).map((option) => (
                  <MenuItem
                    key={`${name}-${option.value}`}
                    value={option.value}
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </FormControl>
      ) : (
        <TextField
          size="small"
          fullWidth
          label={label}
          value={
            name === "country"
              ? getCountryName(value)
              : name === "state"
              ? getStateName(userDetails?.country, value)
              : value || ""
          }
          disabled
        />
      );
    } else if (type === "select") {
      controlNode = isEditable ? (
        <FormControl fullWidth>
          <Controller
            name={name}
            control={control}
            rules={{ required: `${label} is required` }}
            render={({ field, fieldState: { error } }) => (
              <TextField
                size="small"
                select
                fullWidth
                {...field}
                label={label}
                error={!!error}
                helperText={error?.message}
              >
                {options.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </FormControl>
      ) : (
        <TextField
          size="small"
          fullWidth
          label={label}
          value={value || ""}
          disabled
        />
      );
    } else if (type === "date") {
      controlNode = isEditable ? (
        <Controller
          name={name}
          control={control}
          rules={{ required: `${label} is required` }}
          render={({ field, fieldState: { error } }) => (
            <DatePicker
              label={label}
              format="DD-MM-YYYY"
              value={field.value ? dayjs(field.value) : null}
              onChange={(date) => field.onChange(date ? date.toISOString() : "")}
              slotProps={{
                textField: {
                  fullWidth: true,
                  size: "small",
                  error: !!error,
                  helperText: error?.message,
                },
              }}
            />
          )}
        />
      ) : (
        <DatePicker
          label={label}
          value={value ? dayjs(value) : null}
          format="DD-MM-YYYY"
          onChange={() => {}}
          disabled
          slotProps={{
            textField: { fullWidth: true, size: "small" },
          }}
        />
      );
    } else if (isURL && !editMode) {
      controlNode = (
        <TextField
          size="small"
          fullWidth
          label={label}
          value={value}
          disabled
          helperText={
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline ml-2"
            >
              {label === "Leave Policy"
                ? "View Leave Policy"
                : label === "Holiday Policy"
                ? "View Holiday Policy"
                : "Open Link"}
            </a>
          }
        />
      );
    } else if (isEditable) {
      controlNode = (
        <Controller
          name={name}
          control={control}
          rules={{
            ...([
              "firstName",
              "lastName",
              "mobilePhone",
              "pinCode",
              "email",
            ].includes(name)
              ? { required: `${label} is required` }
              : {}),

            validate: {
              ...(["firstName", "lastName"].includes(name)
                ? { isAlphanumeric }
                : {}),
              ...(name === "email" ? { isValidEmail } : {}),
              ...(name === "mobilePhone" ? { isValidPhoneNumber } : {}),
              ...(name === "pinCode" ? { isValidPinCode } : {}),
            },
          }}
          render={({ field, fieldState: { error } }) => (
            <TextField
              {...field}
              size="small"
              fullWidth
              label={label}
              error={!!error}
              helperText={error?.message}
            />
          )}
        />
      );
    } else {
      controlNode = (
        <TextField
          size="small"
          fullWidth
          label={label}
          value={value || ""}
          disabled
        />
      );
    }

    return <div key={name}>{controlNode}</div>;
  };

  const infoRows = [
    { icon: MdEmail, label: "Email", value: user.email },
    { icon: MdPhone, label: "Phone", value: auth?.user?.phone ?? "N/A" },
    { icon: MdBusiness, label: "Department", value: user.department },
    {
      icon: MdOutlineLocationOn,
      label: "Work Location",
      value: user.workLocation,
    },
  ];

  const startEdit = () => {
    if (userDetails) reset(getNormalizedUserDetails(userDetails));
    setEditMode(true);
  };

  const cancelEdit = () => {
    if (userDetails) reset(getNormalizedUserDetails(userDetails));
    setEditMode(false);
  };

  return (
    <div className="shared-form-page !p-0">
      <PageFrame className="shared-form-frame">
        <div className="shared-form-shell">
          <header className="shared-form-hero">
            <div className="shared-form-hero-icon" aria-hidden="true">
              <MdOutlinePerson />
            </div>
            <h1>My Profile</h1>
          </header>

          <form onSubmit={handleSubmit(onSubmit)} className="shared-form">
            <div className="flex flex-col gap-3">
              {/* Profile card */}
              <div className="rounded-2xl border border-[#e3e9f1] bg-white px-5 py-4 shadow-[0_2px_8px_rgba(15,23,42,0.06)] flex flex-col items-center gap-4 xl:grid xl:grid-cols-[minmax(620px,1fr)_minmax(420px,0.9fr)] xl:items-center xl:gap-6">
                <div className="flex flex-col items-center text-center xl:flex-row xl:items-center xl:gap-6 xl:text-left xl:border-r xl:border-borderGray xl:pr-6 xl:self-stretch">
                  <button
                    type="button"
                    aria-label="Profile photo options"
                    aria-haspopup="menu"
                    aria-expanded={Boolean(photoMenuAnchor)}
                    disabled={uploading}
                    onClick={(event) => setPhotoMenuAnchor(event.currentTarget)}
                    className="group relative shrink-0 rounded-full overflow-hidden disabled:opacity-60"
                  >
                    <Avatar
                      style={{
                        backgroundColor: user.avatarColor,
                        width: 160,
                        height: 160,
                        fontSize: "3.5rem",
                      }}
                      src={profilePhotoUrl}
                    >
                      {!profilePhotoUrl && user.name?.charAt(0)}
                    </Avatar>
                    <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/55 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                      {uploading ? <CircularProgress size={32} color="inherit" /> : <MdAddAPhoto size={42} />}
                    </span>
                  </button>
                  <div className="flex flex-col items-center xl:items-start">
                  <h2 className="mt-2 xl:mt-0 text-[22px] leading-snug font-pbold text-primary break-words">
                    {user.name}
                  </h2>
                  {user.designation ? (
                    <p className="text-[16px] text-[#4b5b7a] break-words">
                      {user.designation}
                    </p>
                  ) : null}
                  <span
                    className={`mt-1 inline-flex items-center rounded-full px-3 py-1 text-xs font-pmedium text-white ${
                      user.status ? "bg-green-600" : "bg-gray-400"
                    }`}
                  >
                    {user.status ? "Active" : "Inactive"}
                  </span>
                  </div>
                </div>

                <div className="w-full pt-3 border-t border-borderGray flex flex-col gap-3 xl:border-t-0 xl:pt-0 xl:pl-0 xl:self-center">
                  {infoRows.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-center gap-2 min-w-0">
                      <Icon size={16} className="text-primary shrink-0" />
                      <span className="text-[16px] text-gray-600 whitespace-nowrap w-[150px] shrink-0">
                        {label} :
                      </span>
                      <span className="text-[16px] text-gray-500 text-left break-words min-w-0">
                        {value || "—"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                aria-label="Upload profile photo"
                onChange={handleFileChange}
              />
              <Menu
                anchorEl={photoMenuAnchor}
                open={Boolean(photoMenuAnchor)}
                onClose={() => setPhotoMenuAnchor(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                transformOrigin={{ vertical: "top", horizontal: "left" }}
                slotProps={{ paper: { sx: { bgcolor: "#fff", color: "#3b5681", border: "1px solid #e3e9f1", borderRadius: 3, minWidth: 192, mt: 1, boxShadow: "0 8px 24px rgba(30, 61, 115, 0.12)", "& .MuiMenuItem-root:hover": { bgcolor: "#f1f5fb" } } } }}
              >
                <MenuItem disabled={!profilePhotoUrl} onClick={() => { setPhotoMenuAnchor(null); setViewPhotoOpen(true); }}>
                  <MdVisibility className="mr-3" size={19} /> View photo
                </MenuItem>
                <MenuItem onClick={() => { setPhotoMenuAnchor(null); setCameraOpen(true); }}>
                  <MdCameraAlt className="mr-3" size={19} /> Take photo
                </MenuItem>
                <MenuItem onClick={() => { setPhotoMenuAnchor(null); photoInputRef.current?.click(); }}>
                  <MdFolderOpen className="mr-3" size={19} /> Upload photo
                </MenuItem>
                <MenuItem
                  disabled={!profilePhotoUrl}
                  onClick={handleRemovePhoto}
                  sx={{ borderTop: "1px solid #e3e9f1", mt: 1, pt: 1 }}
                >
                  <MdDeleteOutline className="mr-3" size={19} /> Remove photo
                </MenuItem>
              </Menu>
              <Dialog
                open={viewPhotoOpen}
                onClose={() => setViewPhotoOpen(false)}
                maxWidth="sm"
                fullWidth
                slotProps={{
                  backdrop: { sx: { bgcolor: "rgba(23, 32, 51, 0.8)", backdropFilter: "blur(2px)" } },
                  paper: { sx: { border: "1px solid #dfe6ef", borderRadius: "16px", p: 1.5, maxHeight: "calc(100dvh - 48px)", overflow: "hidden" } },
                }}
              >
                <div className="flex justify-end pb-2">
                  <button type="button" onClick={() => setViewPhotoOpen(false)} aria-label="Close photo view" className="rounded-md p-1 text-[#7b8794] transition-colors duration-150 hover:bg-[#fee2e2] hover:text-[#dc2626]">
                    <MdOutlineClose size={19} />
                  </button>
                </div>
                {profilePhotoUrl && (
                  <div className="min-h-0 rounded-xl border border-[#dfe6ef] bg-[#f8fafc] p-2">
                    <img
                      src={profilePhotoUrl}
                      alt="Profile"
                      className="mx-auto block w-full rounded-lg object-contain"
                      style={{ maxHeight: "calc(100dvh - 150px)" }}
                    />
                  </div>
                )}
              </Dialog>
              <ProfilePhotoCameraDialog
                open={cameraOpen}
                onClose={() => setCameraOpen(false)}
                onCapture={(photoFile) => {
                  setCameraOpen(false);
                  setCropPhoto({ file: photoFile, source: "camera" });
                }}
              />
              <ProfilePhotoCropDialog
                file={cropPhoto?.file}
                source={cropPhoto?.source}
                onClose={() => setCropPhoto(null)}
                onRetry={() => {
                  const retrySource = cropPhoto?.source;
                  setCropPhoto(null);
                  if (retrySource === "camera") setCameraOpen(true);
                  else photoInputRef.current?.click();
                }}
                onSave={async (photoFile) => {
                  const saved = await handleUpload(photoFile);
                  if (saved) setCropPhoto(null);
                }}
              />

              {/* Form sections */}
              <div className="flex flex-col gap-3 min-w-0">
                <FormSection
                  title="Personal Information"
                  icon={MdOutlinePerson}
                  columns={3}
                >
                  {PERSONAL_INFO_FIELDS.map(renderField)}
                </FormSection>

                {otherSections.map((section) => (
                  <FormSection
                    key={section.title}
                    title={section.title}
                    icon={section.icon}
                    columns={3}
                  >
                    {section.fields.map(renderField)}
                  </FormSection>
                ))}

                {editMode ? (
                  <FormActions
                    onReset={cancelEdit}
                    resetLabel="Cancel"
                    submitLabel="Save"
                    isSubmitting={mutation.isPending}
                  />
                ) : (
                  <div className="shared-form-actions shared-form-actions--center">
                    <PrimaryButton
                      title="Edit"
                      type="button"
                      handleSubmit={startEdit}
                    />
                  </div>
                )}
              </div>
            </div>
          </form>
        </div>
      </PageFrame>
    </div>
  );
};

export default UserDetails;
