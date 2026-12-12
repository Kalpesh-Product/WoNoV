import { useEffect, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Autocomplete,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
  Button,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import PrimaryButton from "../../../components/PrimaryButton";
import {
  DatePicker,
  LocalizationProvider,
  TimePicker,
} from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useMutation, useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import useAuth from "../../../hooks/useAuth";
import { FormLayout, FormSection } from "../../../components/Forms/FormLayout";
import {
  LuCalendarClock,
  LuRotateCcw,
  LuSave,
  LuSend,
  LuUserPlus,
  LuUserRound,
  LuUsers,
} from "react-icons/lu";
import {
  isAlphanumeric,
  isValidPhoneNumber,
  noOnlyWhitespace,
} from "../../../utils/validators";

const ADD_VISITOR_DRAFT_KEY = "addVisitorDraft";

const AddVisitor = () => {
  const uniqueId = () =>
    `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      gender: "",
      address: "",
      phoneNumber: "",
      purposeOfVisit: "",
      idProof: {
        idType: uniqueId(),
        idNumber: uniqueId(),
      },

      dateOfVisit: null,
      checkIn: null,
      checkInBy: "",
      checkOut: null,
      checkOutBy: "",
      toMeet: "",
      location: "",
      unit: "",
      department: "",
      clientToMeet: "",
      toMeetCompany: "",
      visitorType: "",
      visitorCompany: "",
      paymentAmount: "",
      paymentStatus: "",
      scheduledDate: null,
    },
  });

  const { auth } = useAuth();

  const selectedCompany = watch("toMeetCompany");
  const firstName = watch("firstName");
  const lastName = watch("lastName");
  const phoneNumber = watch("phoneNumber");
  const selectedIdType = watch("idProof.idType");
  const visitorType = watch("visitorType");
  const watchLocation = watch("location");

  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [debouncedVisitorPhone, setDebouncedVisitorPhone] = useState("");
  const axios = useAxiosPrivate();
  const navigate = useNavigate();

  useEffect(() => {
    setDebouncedVisitorPhone("");

    const hasValidIdentity =
      firstName?.trim() &&
      lastName?.trim() &&
      isValidPhoneNumber(String(phoneNumber || "")) === true;

    if (!hasValidIdentity) return undefined;

    const timeoutId = setTimeout(
      () => setDebouncedVisitorPhone(String(phoneNumber).trim()),
      400,
    );

    return () => clearTimeout(timeoutId);
  }, [firstName, lastName, phoneNumber]);

  const {
    data: visitorCheck,
    isFetching: isCheckingVisitor,
    isError: isVisitorCheckError,
  } = useQuery({
    queryKey: ["visitor-exists", debouncedVisitorPhone],
    queryFn: async () => {
      const response = await axios.get("/api/visitors/check-existing", {
        params: { phoneNumber: debouncedVisitorPhone },
      });
      return response.data;
    },
    enabled: Boolean(debouncedVisitorPhone),
    retry: false,
  });

  const existingVisitor = visitorCheck?.exists
    ? visitorCheck.visitor
    : null;
  const { data: employees = [], isLoading } = useQuery({
    queryKey: ["employees"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/users/fetch-users");
        return response.data;
      } catch (error) {
        throw new Error(error.response.data.message);
      }
    },
  });

  const { data: clientCompanies = [], clientCompaniesIsLoading } = useQuery({
    queryKey: ["clientCompanies"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/sales/co-working-clients");
        return response.data;
      } catch (error) {
        throw new Error(error.response.data.message);
      }
    },
  });

  const { data: visitorCompanyRecords = [], isLoading: visitorCompaniesLoading } =
    useQuery({
      queryKey: ["visitor-company-options"],
      queryFn: async () => {
        const response = await axios.get("/api/visitors/fetch-visitors", {
          params: { searchContext: "visitor-company-dropdown" },
        });
        return Array.isArray(response.data) ? response.data : [];
      },
    });

  const visitorCompanyOptions = useMemo(
    () =>
      Array.from(
        new Set(
          visitorCompanyRecords
            .map((visitor) => String(visitor?.visitorCompany || "").trim())
            .filter(Boolean),
        ),
      ).sort((first, second) => first.localeCompare(second)),
    [visitorCompanyRecords],
  );

  const { data: clientMembers = [], isLoading: clientMembersIsLoading } =
    useQuery({
      queryKey: ["clientMembers", selectedCompany],
      queryFn: async () => {
        try {
          const response = await axios.get(
            `/api/sales/co-working-client-members?clientId=${selectedCompany}`
          );
          return response.data;
        } catch (error) {
          throw new Error(error.response.data.message);
        }
      },
      enabled: !!selectedCompany, // <-- Runs only if selectedCompany has a truthy value
    });


      const { data: unitsData = [], isPending: isUnitsPending } = useQuery({
    queryKey: ["unitsData"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/company/fetch-units");
        return response.data;
      } catch (error) {
        console.error("Error fetching units data:", error);
        return [];
      }
    },
  });
  //---------------------------------------Data processing----------------------------------------------------//
  const getEmployeeDepartments = (employee) =>
    Array.isArray(employee?.departments) ? employee.departments : [];

  const departmentMap = new Map();
  employees.forEach((employee) => {
    getEmployeeDepartments(employee).forEach((department) => {
      departmentMap.set(department._id, department);
    });
  });
  const uniqueDepartments = Array.from(departmentMap.values());

  const departmentEmployees = employees.filter((item) =>
    getEmployeeDepartments(item).some((dept) => dept._id === selectedDepartment)
  );

  const filteredClientCompanies = useMemo(() => {
    const seenNames = new Set();

    return clientCompanies.filter((client) => {
      if (client?.isActive === false) return false;

      const normalizedName = (client?.clientName || "").trim().toLowerCase();
      if (!normalizedName) return false;

      if (["biznest", "biz nest"].includes(normalizedName)) {
        return false;
      }

      if (seenNames.has(normalizedName)) {
        return false;
      }

      seenNames.add(normalizedName);
      return true;
    });
  }, [clientCompanies]);
  //---------------------------------------Data processing----------------------------------------------------//
  const { mutate: addVisitor, isPending: isMutateVisitor } = useMutation({
    mutationKey: ["addVisitor"],
    mutationFn: async (data) => {
      const isBiznest = data.toMeetCompany === "6799f0cd6a01edbe1bc3fcea";
      console.log("viz data", data.toMeet);
      console.log("isBiznest", isBiznest);
      const response = await axios.post("/api/visitors/add-visitor", {
        ...data,
        department: selectedDepartment === "na" ? null : selectedDepartment,
        toMeet: isBiznest ? data.toMeet : null, // only for BIZNest
        clientToMeet: !isBiznest ? data.toMeet : null, // only for other companies
      });

      return response.data;
    },
    onSuccess: (data) => {
      reset();
      toast.custom((t) => (
        <div className="p-4 bg-successGreen rounded shadow text-green-800 flex flex-col gap-4">
          <span className="text-content font-pmedium">
            {data.message || "Visitor Added Successfully"}
          </span>
        </div>
      ));
    },
    onError: (error) => {
      toast.error(error.response.data.message || "Error Adding Visitor");
    },
  });
  const onSubmit = (data) => {
    if (existingVisitor) {
      toast.error(
        "Visitor already exists. Continue from Repeat Visitors in Mix Bag.",
      );
      return;
    }

    const isBiznest = data.toMeetCompany === "6799f0cd6a01edbe1bc3fcea";

    const payload = {
      ...data,
      visitorFlag: "Visitor",
        building: data.location || null,
      department: isBiznest
        ? data.department === "na"
          ? null
          : data.department
        : null,
      toMeet: isBiznest
        ? data.department === "na"
          ? null
          : data.toMeet
        : data.toMeet || null, // allow client member ID
      checkInBy: auth?.user
        ? `${auth.user.firstName || ""} ${auth.user.lastName || ""}`.trim() ||
        auth.user.name ||
        auth.user.email ||
        "Unknown User"
        : "-",
    };
    console.log("PAYLOAD BEING SENT:", JSON.stringify(payload, null, 2));

    addVisitor(payload);
  };

  const handleReset = () => {
    reset();
  };

  const handleSaveAsDraft = () => {
    try {
      window.localStorage.setItem(
        ADD_VISITOR_DRAFT_KEY,
        JSON.stringify(getValues()),
      );
      toast.success("Visitor draft saved");
    } catch {
      toast.error("Unable to save draft");
    }
  };

  useEffect(() => {
    setValue("checkIn", dayjs(new Date()));
  }, [setValue]);

  return (
    <FormLayout
      title="Add Visitor"
      icon={LuUserPlus}
      onSubmit={handleSubmit(onSubmit)}
      actions={
        <div className="shared-form-actions">
          <button
            type="button"
            className="shared-form-action-button shared-form-reset-button"
            onClick={handleReset}
          >
            <LuRotateCcw aria-hidden="true" />
            <span>Reset</span>
          </button>
          <div className="shared-form-primary-actions">
            <button
              type="button"
              className="shared-form-action-button shared-form-draft-button"
              onClick={handleSaveAsDraft}
            >
              <LuSave aria-hidden="true" />
              <span>Save as Draft</span>
            </button>
            <PrimaryButton
              type="submit"
              title="Submit"
              icon={LuSend}
              isLoading={isMutateVisitor}
              disabled={
                isMutateVisitor || isCheckingVisitor || Boolean(existingVisitor)
              }
            />
          </div>
        </div>
      }
    >
      <FormSection title="Visitor Details" icon={LuUserRound}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:col-span-3">
                <Controller
                  name="firstName"
                  control={control}
                  rules={{
                    required: "First Name is required",
                    validate: {
                      noOnlyWhitespace,
                      isAlphanumeric,
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      error={!!errors.firstName}
                      helperText={errors.firstName?.message}
                      label="First Name"
                      fullWidth
                    />
                  )}
                />
                <Controller
                  name="lastName"
                  control={control}
                  rules={{
                    required: "Last Name is required",
                    validate: {
                      noOnlyWhitespace,
                      isAlphanumeric,
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      error={!!errors.lastName}
                      helperText={errors.lastName?.message}
                      label="Last Name"
                      fullWidth
                    />
                  )}
                />
          </div>
                <Controller
                  name="phoneNumber"
                  control={control}
                  rules={{
                    required: "Phone Number is required",
                    validate: {
                      isValidPhoneNumber,
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      label="Phone"
                      type="number"
                      error={!!errors.phoneNumber}
                      helperText={errors.phoneNumber?.message}
                      fullWidth
                    />
                  )}
                />
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      error={!!errors.email}
                      helperText={errors.email?.message}
                      label="Email"
                      fullWidth
                    />
                  )}
                />

                {debouncedVisitorPhone && (
                  <div className="md:col-span-3" style={{ order: 99 }}>
                    {isCheckingVisitor ? (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CircularProgress size={16} />
                        <span>Checking for an existing visitor…</span>
                      </div>
                    ) : existingVisitor ? (
                      <Alert
                        severity="warning"
                        action={
                          <Button
                            color="inherit"
                            size="small"
                            onClick={() => {
                              const params = new URLSearchParams();

                              if (existingVisitor.id) {
                                params.set("visitorId", existingVisitor.id);
                              }
                              if (existingVisitor.lastVisitedAt) {
                                params.set(
                                  "lastVisitedAt",
                                  existingVisitor.lastVisitedAt,
                                );
                              }

                              navigate({
                                pathname:
                                  "/app/visitors/mix-bag/repeat-visitors/repeat-internal-visitors",
                                search: params.toString()
                                  ? `?${params.toString()}`
                                  : "",
                              });
                            }}
                          >
                            Repeat Visitor
                          </Button>
                        }
                      >
                        {[
                          existingVisitor.firstName,
                          existingVisitor.lastName,
                        ]
                          .filter(Boolean)
                          .join(" ") || "This visitor"}{" "}
                        already exists with this phone number.
                        {existingVisitor.lastVisitedAt && (
                          <span className="block mt-1">
                            Last visited: {" "}
                            {dayjs(existingVisitor.lastVisitedAt).format(
                              "DD MMM YYYY, hh:mm A",
                            )}
                          </span>
                        )}
                      </Alert>
                    ) : isVisitorCheckError ? (
                      <Alert severity="info">
                        Visitor availability could not be checked. The phone
                        number will still be verified on submit.
                      </Alert>
                    ) : (
                      <span className="text-sm text-green-700">
                        No existing visitor found.
                      </span>
                    )}
                  </div>
                )}

                <Controller
                  name="gender"
                  control={control}
                  rules={{ required: "Gender is required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      error={!!errors.gender}
                      select
                      helperText={errors.gender?.message}
                      size="small"
                      label="Gender"
                      fullWidth
                    >
                      <MenuItem value="" disabled>
                        Select Gender
                      </MenuItem>
                      <MenuItem value="male">Male</MenuItem>
                      <MenuItem value="female">Female</MenuItem>
                    </TextField>
                  )}
                />

                <Controller
                  name="visitorType"
                  control={control}
                  rules={{ required: "Visitor type is required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      select
                      label="Select Visitor Type"
                      error={!!errors.visitorType}
                      helperText={errors.visitorType?.message}
                    >
                      <MenuItem value="" disabled>
                        Select Visitor Type
                      </MenuItem>
                      <MenuItem value="Walk In">Walk In</MenuItem>
                      <MenuItem value="Scheduled">Scheduled</MenuItem>
                    </TextField>
                  )}
                />
                <Controller
                  name="visitorCompany"
                  control={control}
                  render={({ field: { onChange, value, ...field } }) => (
                    <Autocomplete
                      {...field}
                      fullWidth
                      freeSolo
                      autoSelect
                      selectOnFocus
                      options={visitorCompanyOptions}
                      value={value || null}
                      loading={visitorCompaniesLoading}
                      noOptionsText="No options — type to add"
                      onChange={(_, selectedValue) =>
                        onChange(selectedValue || "")
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          size="small"
                          fullWidth
                          label="Visitor Company"
                        />
                      )}
                    />
                  )}
                />

                <Controller
                  name="purposeOfVisit"
                  control={control}
                  rules={{
                    required: "Purpose is required",
                    validate: {
                      noOnlyWhitespace,
                      isAlphanumeric,
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      label="Purpose of visit"
                      error={!!errors.purposeOfVisit}
                      helperText={errors.purposeOfVisit?.message}
                      fullWidth
                    />
                  )}
                />
        </div>
      </FormSection>

      <FormSection title="To Meet" icon={LuUsers}>
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <Controller
                  name="location"
                  control={control}
                  rules={{ required: "Location is required" }}
                  render={({ field }) => (
                     <TextField
                      {...field}
                      size="small"
                      select
                      fullWidth
                      label={"Location"}
                      error={!!errors.location}
                      helperText={errors.location?.message}
                      className="md:col-span-3"
                    >
                        <MenuItem value="">Select Location</MenuItem>
                        {auth.user.company.workLocations.length > 0 ? (
                          auth.user.company.workLocations.map((loc) => (
                            <MenuItem key={loc._id} value={loc._id}>
                              {loc.buildingName}
                            </MenuItem>
                          ))
                        ) : (
                          <MenuItem disabled>No Locations Available</MenuItem>
                        )}
                      </TextField>
                  )}
                />

                <Controller
                  name="unit"
                  control={control}
                  rules={{ required: "Unit is required" }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      size="small"
                                           fullWidth
                      label="Select Unit"
                      disabled={!watchLocation}
                      error={!!errors.unit}
                      helperText={errors.unit?.message}
                      className="md:col-span-3"
                    >
                      <MenuItem value="">
                        Select Unit
                      </MenuItem>
                      {isUnitsPending ? (
                        <MenuItem disabled>
                          <CircularProgress size={20} />
                        </MenuItem>
                      ) : (
                        unitsData
                          .filter((item) => item.building?._id === watchLocation)
                          .map((item) => (
                            <MenuItem key={item._id} value={item._id}>
                              {item.unitNo}
                            </MenuItem>
                          ))
                      )}
                    </TextField>
                  )}
                />
                {/* </div>
              <div className="grid grid-cols sm:grid-cols-1 md:grid-cols-3 gap-2 p-2 "> */}
                
                <Controller
                  name="toMeetCompany"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      label={"Select Company"}
                      fullWidth
                      onChange={(e) => {
                        field.onChange(e);
                        setSelectedDepartment("");
                      }}
                      select
                        className="md:col-span-2"
                    >
                      <MenuItem value="" disabled>
                        Select Company
                      </MenuItem>
                      <MenuItem value="6799f0cd6a01edbe1bc3fcea">
                        BIZNest
                      </MenuItem>
                       {filteredClientCompanies.map((client) => (
                        <MenuItem key={client._id} value={client._id}>
                          {client.clientName}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <Controller
                  name="department"
                  control={control}
                  rules={{
                    validate: (value) => {
                      if (selectedCompany === "6799f0cd6a01edbe1bc3fcea") {
                        return value ? true : "Department is required";
                      }
                      return true;
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size="small"
                      label={"Select Department"}
                      fullWidth
                        className="md:col-span-2"
                      disabled={selectedCompany !== "6799f0cd6a01edbe1bc3fcea"}
                      onChange={(e) => {
                        field.onChange(e);
                        setSelectedDepartment(e.target.value);
                      }}
                      select
                      error={!!errors.department}
                      helperText={errors.department?.message}
                    >
                      <MenuItem value="">Select Department</MenuItem>
                      {visitorType === "Meeting" && (
                        <MenuItem value="na">N/A</MenuItem>
                      )}
                      {uniqueDepartments.map((department) => (
                        <MenuItem key={department._id} value={department._id}>
                          {department.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <Controller
                  name="toMeet"
                  control={control}
                  render={({ field }) => {
                    const isBiznest =
                      selectedCompany === "6799f0cd6a01edbe1bc3fcea";
                    const showClientMembers = selectedCompany && !isBiznest;
                    const showBiznestEmployees =
                      isBiznest &&
                      selectedDepartment &&
                      selectedDepartment !== "na";

                    return (
                      <TextField
                        {...field}
                        select
                        size="small"
                        fullWidth
                        className="md:col-span-2"
                        disabled={
                          (!showClientMembers && !showBiznestEmployees) ||
                          (isBiznest && selectedDepartment === "na")
                        }
                        label={"Select Person"}
                      >
                        <MenuItem value="">Select the person to meet</MenuItem>

                        {/* Show client members if a non-BIZNest company is selected */}
                        {showClientMembers && !clientMembersIsLoading ? (
                          clientMembers.map((member) => (
                            <MenuItem key={member._id} value={member._id}>
                              {member.employeeName}
                            </MenuItem>
                          ))
                        ) : showClientMembers && clientMembersIsLoading ? (
                          <MenuItem disabled>
                            <CircularProgress size={20} />
                          </MenuItem>
                        ) : null}

                        {/* Show BIZNest employees from selected department */}
                        {showBiznestEmployees && !isLoading ? (
                          departmentEmployees.map((emp) => (
                            <MenuItem key={emp._id} value={emp._id}>
                              {emp.firstName} {emp.lastName}
                            </MenuItem>
                          ))
                        ) : showBiznestEmployees && isLoading ? (
                          <MenuItem disabled>
                            <CircularProgress size={20} />
                          </MenuItem>
                        ) : null}
                      </TextField>
                    );
                  }}
                />
                      </div>
      </FormSection>

      <FormSection title="Date & Time" icon={LuCalendarClock} fullWidth>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Controller
                      name="scheduledDate"
                      control={control}
                      render={({ field }) => {
                        const visitType =
                          visitorType !== "Scheduled"
                            ? dayjs(new Date())
                            : field.value;
                        return (
                          <DatePicker
                            {...field}
                            format="DD-MM-YYYY"
                            label={"Scheduled Date"}
                            disablePast
                            disabled={visitorType !== "Scheduled"}
                            value={visitType}
                            onChange={(e) => field.onChange(e)}
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                size: "small",
                                error: !!errors.scheduledDate,
                                helperText: errors.scheduledDate?.message,
                              },
                            }}
                          />
                        );
                      }}
                    />
                  </LocalizationProvider>

                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Controller
                      name="checkIn"
                      control={control}
                      rules={{ required: "Check-In time is required" }}
                      render={({ field }) => (
                        <TimePicker
                          {...field}
                          label={"Check-In Time"}
                          slotProps={{
                            textField: {
                              size: "small",
                              error: !!errors.checkIn,
                              helperText: errors.checkIn?.message,
                            },
                          }}
                          render={(params) => (
                            <TextField {...params} fullWidth />
                          )}
                        />
                      )}
                    />
                  </LocalizationProvider>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Controller
                      name="checkOut"
                      control={control}
                      render={({ field }) => (
                        <TimePicker
                          {...field}
                          label={"Check-Out Time"}
                          slotProps={{
                            textField: {
                              size: "small",
                              error: !!errors.checkOut,
                              helperText: errors.checkOut?.message,
                            },
                          }}
                          render={(params) => (
                            <TextField {...params} fullWidth />
                          )}
                          shouldDisableTime={(time, view) => {
                            const startTime = watch("checkIn");

                            if (!startTime) return false;

                            const startDate = dayjs(startTime).toDate(); // <-- the fix
                            const current = time.$d;

                            if (view === "hours") {
                              return current.getHours() < startDate.getHours();
                            }

                            if (view === "minutes") {
                              const selectedHour = dayjs(field.value).isValid()
                                ? dayjs(field.value).hour()
                                : null;

                              return (
                                selectedHour === startDate.getHours() &&
                                current.getMinutes() < startDate.getMinutes()
                              );
                            }

                            return false;
                          }}
                        />
                      )}
                    />
                  </LocalizationProvider>
                </div>
      </FormSection>
    </FormLayout>
  );
};

export default AddVisitor;
