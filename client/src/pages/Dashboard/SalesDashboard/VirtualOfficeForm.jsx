import React, { useEffect, useMemo, useState } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import {
  Autocomplete,
  TextField,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import { State, City } from "country-state-city";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { toast } from "sonner";
import {
  FormActions,
  FormLayout,
  FormSection,
} from "../../../components/Forms/FormLayout";
import useAuth from "../../../hooks/useAuth";
import {
  LuBoxes,
  LuContactRound,
  LuShieldCheck,
  LuUserRound,
  LuUsersRound,
} from "react-icons/lu";

const SOURCING_MANAGER_DEPARTMENT_IDS = new Set([
  "67b2cf85b9b6ed5cedeb9a2e",
  "6798ba9de469e809084e2494",
]);

const VIRTUAL_OFFICE_DRAFT_DATE_FIELDS = [
  "startDate",
  "endDate",
  "rentDate",
  "nextIncrement",
];

const canCreateVirtualOfficeSourcingOption = (user) => {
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
        SOURCING_MANAGER_DEPARTMENT_IDS.has(departmentId) ||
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

const VirtualOfficeForm = () => {
  const queryClient = useQueryClient();
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: {
      clientName: "",
      email: "",
      phone: "",
      brandName: "",
      service: "",
      sector: "",
      channel: "",
      hoCity: "",
      hoState: "",
      building: "",
      unit: "",
      cabinDesks: "",
      securityDeposit: "",
      billingFrequency: "Yearly",
      deskRate: "",
      monthlyFee: "",
      ratePerCabinDesk: "10000",
      openDesks: "1",
      ratePerOpenDesk: "0",
      brokerage: "",
      internalLead: "",
      annualIncrement: "",
      perDeskMeetingCredits: "",
      totalMeetingCredits: "",
      startDate: null,
      endDate: null,
      lockinPeriod: "",
      rentDate: null,
      nextIncrement: null,
      localPocName: "",
      localPocEmail: "",
      localPocPhone: "",
      hOPocName: "",
      hOPocEmail: "",
      hOPocPhone: "",
      hOPocAddress: "",
    },
  });
  const { auth } = useAuth();
  const draftStorageKey = useMemo(
    () =>
      `virtual-office-client-draft:${
        auth?.user?._id || auth?.user?.id || "current-user"
      }`,
    [auth?.user?._id, auth?.user?.id],
  );
  const canCreateSourcingOption = useMemo(
    () => canCreateVirtualOfficeSourcingOption(auth?.user),
    [auth?.user],
  );
  // const clientsData = useSelector((state) => state.sales.clientsData);
  // const [selectedUnit, setSelectedUnit] = useState("");

  //-----------------------------------------------------Calculation------------------------------------------------//
  const cabinDesks = useWatch({ control, name: "cabinDesks" });
  const cabinDeskRate = useWatch({ control, name: "ratePerCabinDesk" });
  const totalCabinCost =
    (parseFloat(cabinDesks) || 0) * (parseFloat(cabinDeskRate) || 0);

  const openDesks = useWatch({ control, name: "openDesks" });
  /* const openDesksRate = useWatch({ control, name: "ratePerOpenDesk" });
  const totalOpenDeskCost =
    (parseFloat(openDesks) || 0) * (parseFloat(openDesksRate) || 0); */
  const totalOpenDeskCost = 0;
  const selectedBuilding = useWatch({ control, name: "building" });

  const perDeskCredit = useWatch({ control, name: "perDeskMeetingCredits" });
  const totalMeetingCredits =
    (parseFloat(openDesks || 0) + parseFloat(cabinDesks || 0)) *
    (perDeskCredit || 0);

  useEffect(() => {
    const computed = (
      (parseFloat(openDesks || 0) + parseFloat(cabinDesks || 0)) *
      (parseFloat(perDeskCredit) || 0)
    ).toFixed(2);

    setValue("totalMeetingCredits", computed);
  }, [openDesks, cabinDesks, perDeskCredit, setValue]);

  //-----------------------------------------------------Calculation------------------------------------------------------------//
  const axios = useAxiosPrivate();
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [sourcingOptions, setSourcingOptions] = useState([
    "Google",
    "IPC",
    "LinkedIn",
    "Referral",
    "Walk-IN",
    "WhatsApp",
  ]);
  const [newSourcingOption, setNewSourcingOption] = useState("");

  const { data: savedSourcingOptions = [] } = useQuery({
    queryKey: ["virtualOfficeSourcingOptions"],
    queryFn: async () => {
      const response = await axios.get(
        "/api/sales/virtual-office/sourcing-options",
      );
      return response.data;
    },
  });

  useEffect(() => {
    if (savedSourcingOptions.length) {
      setSourcingOptions(savedSourcingOptions);
    }
  }, [savedSourcingOptions]);

  const { mutate: saveSourcingOption, isPending: isSavingSourcingOption } =
    useMutation({
      mutationFn: async (option) => {
        const response = await axios.post(
          "/api/sales/virtual-office/sourcing-options",
          { option },
        );
        return response.data;
      },
      onSuccess: (data) => {
        setSourcingOptions(data.options);
        queryClient.setQueryData(
          ["virtualOfficeSourcingOptions"],
          data.options,
        );
        toast.success(data.message);
      },
      onError: (error) => {
        toast.error(
          error?.response?.data?.message ||
            error?.message ||
            "Failed to add sourcing",
        );
      },
    });

  const handleAddSourcingOption = (option = newSourcingOption) => {
    if (!canCreateSourcingOption) return;

    const nextOption = String(option || "").trim();
    if (!nextOption) return;

    const existingOption = sourcingOptions.find(
      (option) => option.toLowerCase() === nextOption.toLowerCase(),
    );
    const selectedOption = existingOption || nextOption;

    if (!existingOption) {
      setSourcingOptions((options) =>
        [...options, nextOption].sort((first, second) =>
          first.localeCompare(second, undefined, { sensitivity: "base" }),
        ),
      );
      saveSourcingOption(nextOption);
    }

    setValue("channel", selectedOption, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setNewSourcingOption(selectedOption);
  };

  useEffect(() => {
    setStates(State.getStatesOfCountry("IN"));
  }, []);
  const handleStateSelect = (stateCode) => {
    const city = City.getCitiesOfState("IN", stateCode);

    if (
      stateCode === "GA" &&
      !city.some((item) => item.name?.toLowerCase() === "anjuna")
    ) {
      city.push({
        name: "Anjuna",
        countryCode: "IN",
        stateCode: "GA",
      });
      city.sort((firstCity, secondCity) =>
        (firstCity.name || "").localeCompare(secondCity.name || ""),
      );
    }

    setCities(city);
  };
  const {
    data: units = [],
    isLoading: isUnitsPending,
    // error: isUnitsError,
    refetch: fetchUnits,
  } = useQuery({
    queryKey: ["units"],
    queryFn: async () => {
      const response = await axios.get(
        `/api/company/fetch-units?deskCalculated=true`,
      );
      return response.data;
    },
  });

  const availableBuildings = auth?.user?.company?.workLocations || [];
  const filteredUnits = useMemo(() => {
    if (!selectedBuilding) {
      return [];
    }

    return units.filter((item) => item.building?._id === selectedBuilding);
  }, [selectedBuilding, units]);

  useEffect(() => {
    setValue("unit", "");
  }, [selectedBuilding, setValue]);

  const { data: services = [], isLoading: isServicesPending } = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const response = await axios.get("/api/sales/services");
      return response.data;
    },
    // enabled: false,
  });

  const { mutate: mutateClientData, isPending: isMutateClientPending } =
    useMutation({
      mutationKey: "clientData",
      mutationFn: async (data) => {
        const response = await axios.post(
          "/api/sales/onboard-virtual-office-client",
          data,
        );
        return response.data;
      },
      onSuccess: (data) => {
        queryClient.invalidateQueries({
          queryKey: ["virtualOfficeClientOptions"],
        });
        queryClient.invalidateQueries({ queryKey: ["clientDetails"] });
        toast.success(data.message);
        window.localStorage.removeItem(draftStorageKey);
        reset();
        setNewSourcingOption("");
      },
      onError: (error) => {
              toast.error(
                error?.response?.data?.message ||
                  error?.message || "Failed to onboard client"
              );
            },
    });

  useEffect(() => {
    try {
      const savedDraft = window.localStorage.getItem(draftStorageKey);
      if (!savedDraft) return;

      const parsedDraft = JSON.parse(savedDraft);
      VIRTUAL_OFFICE_DRAFT_DATE_FIELDS.forEach((fieldName) => {
        if (parsedDraft[fieldName]) {
          parsedDraft[fieldName] = dayjs(parsedDraft[fieldName]);
        }
      });
      reset(parsedDraft);
      setNewSourcingOption(parsedDraft.channel || "");
    } catch {
      window.localStorage.removeItem(draftStorageKey);
    }
  }, [draftStorageKey, reset]);

  const onSubmit = (data) => {
    const payload = {
      clientName: data.clientName,
      email: data.email,
      phone: data.phone,
      brandName: data.brandName,
      sector: data.sector,
      channel: data.channel,
      state:
        states.find((item) => item.isoCode === data.hoState)?.name ||
        data.hoState,
      city: data.hoCity,
      building: data.building,
      unit: data.unit,
      termStartDate: data.startDate
        ? dayjs(data.startDate).format("YYYY-MM-DD")
        : null,
      termEnd: data.endDate ? dayjs(data.endDate).format("YYYY-MM-DD") : null,
      lockInPeriodMonths: data.lockinPeriod ? Number(data.lockinPeriod) : 0,
      rentDate: data.rentDate
        ? dayjs(data.rentDate).format("YYYY-MM-DD")
        : null,
      nextIncrementDate: data.nextIncrement
        ? dayjs(data.nextIncrement).format("YYYY-MM-DD")
        : null,
      cabinDesks: Number(data.cabinDesks) || 0,
      securityDeposit: Number(data.securityDeposit) || 0,
      billingFrequency: data.billingFrequency,
      deskRate: Number(data.deskRate) || 0,
      monthlyFee: Number(data.monthlyFee) || 0,
      cabinDeskRate: Number(data.ratePerCabinDesk) || 0,
      openDesks: Number(data.openDesks) || 0,
      openDeskRate: Number(data.ratePerOpenDesk) || 0,
      brokerage: Number(data.brokerage) || 0,
      internalLead: data.internalLead,
      perDeskMeetingCredits: Number(data.perDeskMeetingCredits) || 0,
      annualIncrement: Number(data.annualIncrement) || 0,
      localPoc: {
        name: data.localPocName,
        email: data.localPocEmail,
        phone: data.localPocPhone,
      },
      hoPoc: {
        name: data.hOPocName,
        email: data.hOPocEmail,
        phone: data.hOPocPhone,
        address: data.hOPocAddress,
      },
    };

    mutateClientData(payload);
  };

  const handleReset = () => {
    window.localStorage.removeItem(draftStorageKey);
    reset();
    setNewSourcingOption("");
  };

  const handleSaveDraft = () => {
    try {
      window.localStorage.setItem(
        draftStorageKey,
        JSON.stringify(getValues()),
      );
      toast.success("Virtual office client draft saved");
    } catch {
      toast.error("Unable to save draft");
    }
  };

  // const [selectedValue, setSelectedValue] = useState("Coworking");

  // const handleChange = (event) => {
  //   setSelectedValue(event.target.value);
  // };

  return (
    <FormLayout
      title="Virtual-Office Client Onboarding"
      icon={LuUsersRound}
      onSubmit={handleSubmit(onSubmit)}
      actions={
        <FormActions
          onReset={handleReset}
          onSaveDraft={handleSaveDraft}
          isSubmitting={isMutateClientPending}
        />
      }
    >
      <FormSection
        title="Client Information"
        icon={LuUserRound}
      >
                  <Controller
                    name="clientName"
                    control={control}
                    rules={{ required: "Client Name is required" }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Client Name"
                        error={!!errors.clientName}
                        helperText={errors.clientName?.message}
                        fullWidth
                      />
                    )}
                  />
                  <Controller
                    name="email"
                    control={control}
                    rules={{ required: "Email is required" }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Email"
                        error={!!errors.email}
                        helperText={errors.email?.message}
                        fullWidth
                      />
                    )}
                  />
                  <Controller
                    name="phone"
                    control={control}
                    rules={{ required: "Phone is required" }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Phone"
                        error={!!errors.phone}
                        helperText={errors.phone?.message}
                        fullWidth
                      />
                    )}
                  />
                  <Controller
                    name="brandName"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Brand Name"
                        fullWidth
                      />
                    )}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-3 gap-4">
                    <Controller
                      name="service"
                      control={control}
                      rules={{ required: "Service is required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          select
                          label="Service"
                          error={!!errors.service}
                          helperText={errors.service?.message}
                          fullWidth
                        >
                          <MenuItem value="" disabled>
                            Select a Service
                          </MenuItem>
                          {!isServicesPending ? (
                            services
                              .filter((item) =>
                                [
                                  // "coworking",
                                  "virtual office",
                                ].some((s) =>
                                  item.serviceName.toLowerCase().includes(s)
                                )
                              )
                              .map((item) => (
                                <MenuItem key={item._id} value={item._id}>
                                  {item.serviceName}
                                </MenuItem>
                              ))
                          ) : (
                            <CircularProgress color="#1E3D73" />
                          )}
                        </TextField>
                      )}
                    />
                    <Controller
                      name="sector"
                      control={control}
                      rules={{ required: "Sector is required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          label="Sector"
                          fullWidth
                          error={!!errors.sector}
                          helperText={errors.sector?.message}
                        >
                          <MenuItem value="" disabled>
                            Select a Sector
                          </MenuItem>
                          <MenuItem value="IT & Consulting">
                            IT & Consulting
                          </MenuItem>
                        </TextField>
                      )}
                    />
                    <Controller
                      name="channel"
                      control={control}
                      rules={{ required: "Sourcing is required" }}
                      render={({ field }) => (
                        <Autocomplete
                          freeSolo={canCreateSourcingOption}
                          selectOnFocus
                          clearOnBlur={false}
                          handleHomeEndKeys
                          options={sourcingOptions}
                          value={field.value || null}
                          inputValue={newSourcingOption}
                          loading={isSavingSourcingOption}
                          onInputChange={(_event, value, reason) => {
                            if (reason !== "reset") {
                              setNewSourcingOption(value);
                            }
                          }}
                          onChange={(_event, value) => {
                            if (value && typeof value === "object") {
                              handleAddSourcingOption(value.inputValue);
                              return;
                            }

                            if (
                              value &&
                              !sourcingOptions.some(
                                (option) =>
                                  option.toLowerCase() === value.toLowerCase(),
                              )
                            ) {
                              handleAddSourcingOption(value);
                              return;
                            }

                            field.onChange(value || "");
                            setNewSourcingOption(value || "");
                          }}
                          filterOptions={(options, params) => {
                            const typedValue = params.inputValue.trim();
                            const filteredOptions = options.filter((option) =>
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
                              canCreateSourcingOption &&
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
                            <li {...props} key={option.inputValue || option}>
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
                              label="Sourcing"
                              placeholder={
                                canCreateSourcingOption
                                  ? "Select or Add Source"
                                  : "Select Source"
                              }
                              error={!!errors.channel}
                              helperText={errors.channel?.message}
                            />
                          )}
                        />
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-4">
                    <Controller
                      name="hoState"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          select
                          label="State"
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            handleStateSelect(e.target.value);
                          }}
                          fullWidth
                        >
                          <MenuItem value="">Select a State</MenuItem>
                          {states.map((item) => (
                            <MenuItem value={item.isoCode} key={item.isoCode}>
                              {item.name}
                            </MenuItem>
                          ))}
                        </TextField>
                      )}
                    />
                    <Controller
                      name="hoCity"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          select
                          label="City"
                          fullWidth
                        >
                          <MenuItem value="">Select a State</MenuItem>
                          {cities.map((item) => (
                            <MenuItem
                              value={item.name}
                              key={`${item.name}-${item.stateCode}-${item.latitude}`}
                            >
                              {item.name}
                            </MenuItem>
                          ))}
                        </TextField>
                      )}
                    />
                  </div>
      </FormSection>
      <FormSection
        title="Space & Desks"
        icon={LuBoxes}
      >
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <Controller
                      name="building"
                      control={control}
                      rules={{ required: "Building is required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          select
                          label="Building"
                          error={!!errors.building}
                          helperText={errors.building?.message}
                          fullWidth
                        >
                          <MenuItem value="">Select a Building</MenuItem>
                          {availableBuildings.length > 0 ? (
                            availableBuildings.map((item) => (
                              <MenuItem key={item._id} value={item._id}>
                                {item.buildingName}
                              </MenuItem>
                            ))
                          ) : (
                            <MenuItem disabled>No Buildings Available</MenuItem>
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
                          onClick={fetchUnits}
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            fetchUnits();
                          }}
                          size="small"
                          select
                          label="Unit"
                          error={!!errors.unit}
                          helperText={errors.unit?.message}
                          fullWidth
                        >
                          <MenuItem value="">Select a Unit</MenuItem>
                          {isUnitsPending ? (
                            <MenuItem disabled>
                              <CircularProgress size={20} color="inherit" />
                            </MenuItem>
                          ) : filteredUnits.length > 0 ? (
                            filteredUnits.map((item) => (
                              <MenuItem key={item._id} value={item._id}>
                                {item.unitNo}
                              </MenuItem>
                            ))
                          ) : (
                            <MenuItem disabled>
                              {selectedBuilding
                                ? "No units available"
                                : "Select a building first"}
                            </MenuItem>
                          )}
                        </TextField>
                      )}
                    />
                  </div>


                  {/* <div className="flex gap-2">
                    <div className="w-1/2">
                      <Controller
                        name="cabinDesks"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            size="small"
                            type="number"
                            label="Cabin Desks"
                            fullWidth
                          />
                        )}
                      />
                    </div> */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <Controller
                      name="securityDeposit"
                      control={control}
                      rules={{ required: "Security Deposit is required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          type="number"
                          label="Security Deposit"
                          error={!!errors.securityDeposit}
                          helperText={errors.securityDeposit?.message}
                          fullWidth
                        />
                      )}
                    />
                     <Controller
                      name="billingFrequency"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          select
                          label="Billing Frequency"
                          fullWidth
                        >
                          <MenuItem value="Monthly">Monthly</MenuItem>
                          <MenuItem value="Yearly">Yearly</MenuItem>
                        </TextField>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
                    <Controller
                      name="deskRate"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          type="number"
                          label="Desk Rate"
                          inputProps={{ min: 0, step: "any" }}
                          fullWidth
                        />
                      )}
                    />
                    <Controller
                      name="monthlyFee"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          type="number"
                          label="Monthly Fee"
                          inputProps={{ min: 0, step: "any" }}
                          fullWidth
                        />
                      )}
                    />
                  </div>
                  {/* </div>

                  <div className="flex gap-2">  */}
                  {/* <div className="w-1/2">
                      <Controller
                        name="ratePerCabinDesk"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            size="small"
                            type="number"
                            label="Cabin Desk Rate"
                            fullWidth
                          />
                        )}
                      />
                    </div>
                    <div className="w-1/2">
                      <TextField
                        value={totalCabinCost}
                        size="small"
                        disabled
                        type="number"
                        label={"Total"}
                        fullWidth
                      />
                    </div>
                  </div> */}

                  <div className="flex gap-2">
                    <div className="w-1/2">
                      <Controller
                        name="openDesks"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            size="small"
                            type="number"
                            label="Open Desks"
                            disabled
                            fullWidth
                          />
                        )}
                      />
                    </div>
                    <div className="w-1/2">
                      <Controller
                        name="ratePerOpenDesk"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            value={0}
                            size="small"
                            type="number"
                            label="Open Desk Rate"
                            disabled
                            fullWidth
                          />
                        )}
                      />
                    </div>
                    <div className="w-1/2">
                      <TextField
                        value={totalOpenDeskCost}
                        size="small"
                        disabled
                        type="number"
                        label={"Total"}
                        fullWidth
                      />
                    </div>
                  </div>
                  {/* <Controller
                    name="annualIncrement"
                    control={control}
                    rules={{ required: "Annual Increment is required" }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Annual Increment"
                        type="number"
                        error={!!errors.annualIncrement}
                        helperText={errors.annualIncrement?.message}
                        fullWidth
                      />
                    )}
                  />
                  <div className="flex gap-2">
                    <Controller
                      name="perDeskMeetingCredits"
                      control={control}
                      rules={{
                        required: "Per Desk Meeting Credits is required",
                      }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          type="number"
                          error={!!errors.perDeskMeetingCredits}
                          helperText={errors.perDeskMeetingCredits?.message}
                          label="Per Desk Meeting Credits"
                          fullWidth
                        />
                      )}
                    />
                  </div>
                  <Controller
                    name="totalMeetingCredits"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        type="number"
                        disabled
                        label="Total Meeting Credits"
                        fullWidth
                      />
                    )}
                  /> */}
                <div className="flex gap-2 w-full">
                  <div className="flex-1 min-w-0">
                  {/* Annual Increment */}
                    <Controller
                      name="annualIncrement"
                      control={control}
                      rules={{ required: "Annual Increment is required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          label="Annual Increment"
                          type="number"
                          error={!!errors.annualIncrement}
                          helperText={errors.annualIncrement?.message}
                          fullWidth
                        />
                      )}
                    />
                  </div>

                  {/* Per Desk Meeting Credits */}
                  <div className="flex-1 min-w-0">
                    <Controller
                      name="perDeskMeetingCredits"
                      control={control}
                      rules={{
                        required: "Per Desk Meeting Credits is required",
                      }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          type="number"
                          error={!!errors.perDeskMeetingCredits}
                          helperText={errors.perDeskMeetingCredits?.message}
                          label="Per Desk Meeting Credits"
                          fullWidth
                        />
                      )}
                    />
                  </div>

                  {/* Total Meeting Credits */}
                  <div className="flex-1 min-w-0">
                    <Controller
                      name="totalMeetingCredits"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          type="number"
                          disabled
                          label="Total Meeting Credits"
                          fullWidth
                        />
                      )}
                    />
                  </div>
                </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <Controller
                      name="brokerage"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          type="number"
                          label="Brokerage"
                          inputProps={{ min: 0 }}
                          fullWidth
                        />
                      )}
                    />
                    <Controller
                      name="internalLead"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          label="Internal Lead"
                          fullWidth
                        />
                      )}
                    />
                  </div>
      </FormSection>

      <FormSection
        title="KYC"
        icon={LuShieldCheck}
        columns={2}
        fullWidthLastChild
      >
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Controller
                      name="startDate"
                      control={control}
                      rules={{ required: "Start Date is required" }}
                      render={({ field }) => (
                        <DatePicker
                          {...field}
                          label={"Start Date"}
                          format="DD-MM-YYYY"
                          value={field.value || null}
                          onChange={(e) => field.onChange(e)}
                          slotProps={{
                            textField: {
                              size: "small",
                              fullWidth: true,
                              error: !!errors.startDate,
                              helperText: errors.startDate?.message,
                            },
                          }}
                        />
                      )}
                    />
                  </LocalizationProvider>

                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Controller
                      name="endDate"
                      control={control}
                      rules={{ required: "End Date is Required" }}
                      render={({ field }) => (
                        <DatePicker
                          {...field}
                          format="DD-MM-YYYY"
                          label="Select End Date"
                          value={field.value || null}
                          onChange={(e) => field.onChange(e)}
                          slotProps={{
                            textField: {
                              size: "small",
                              fullWidth: true,
                              error: !!errors.endDate,
                              helperText: errors.endDate?.message,
                            },
                          }}
                        />
                      )}
                    />
                  </LocalizationProvider>

                  <Controller
                    name="lockinPeriod"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Lock-in Period (Months)"
                        type="number"
                        fullWidth
                      />
                    )}
                  />

                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Controller
                      name="rentDate"
                      control={control}
                      rules={{ required: "Rent Date is required" }}
                      render={({ field }) => (
                        <DatePicker
                          {...field}
                          label={"Rent Date"}
                          format="DD-MM-YYYY"
                          value={field.value || null}
                          onChange={(e) => field.onChange(e)}
                          slotProps={{
                            textField: {
                              size: "small",
                              fullWidth: true,
                              error: !!errors.rentDate,
                              helperText: errors.rentDate?.message,
                            },
                          }}
                        />
                      )}
                    />
                  </LocalizationProvider>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Controller
                      name="nextIncrement"
                      control={control}
                      rules={{ required: "Next Increment is required" }}
                      render={({ field }) => (
                        <DatePicker
                          {...field}
                          label={"Next Increment"}
                          format="DD-MM-YYYY"
                          value={field.value || null}
                          onChange={(e) => field.onChange(e)}
                          slotProps={{
                            textField: {
                              size: "small",
                              fullWidth: true,
                              error: !!errors.nextIncrement,
                              helperText: errors.nextIncrement?.message,
                            },
                          }}
                        />
                      )}
                    />
                  </LocalizationProvider>
      </FormSection>
      <FormSection
        title="Points Of Contact"
        icon={LuContactRound}
        columns={2}
        fullWidthLastChild
      >
                  <Controller
                    name="localPocName"
                    control={control}
                    rules={{ required: "Local POC Name is required" }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Local POC Name"
                        error={!!errors.localPocName}
                        helperText={errors.localPocName?.message}
                        fullWidth
                      />
                    )}
                  />
                  <Controller
                    name="localPocEmail"
                    control={control}
                    rules={{ required: "Local POC Email is required" }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="Local POC Email"
                        error={!!errors.localPocEmail}
                        helperText={errors.localPocEmail?.message}
                        fullWidth
                      />
                    )}
                  />
                  <Controller
                    name="localPocPhone"
                    control={control}
                    rules={{ required: "Local POC Phone is required" }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        type="text"
                        label="Local POC Phone"
                        error={!!errors.localPocPhone}
                        helperText={errors.localPocPhone?.message}
                        fullWidth
                      />
                    )}
                  />

                  <Controller
                    name="hOPocName"
                    control={control}
                    rules={{ required: "HO POC Name is required" }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        label="HO POC Name"
                        error={!!errors.hOPocName}
                        helperText={errors.hOPocName?.message}
                        fullWidth
                      />
                    )}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Controller
                      name="hOPocEmail"
                      control={control}
                      rules={{ required: "HO POC Email is required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          label="HO POC Email"
                          error={!!errors.hOPocEmail}
                          helperText={errors.hOPocEmail?.message}
                          fullWidth
                        />
                      )}
                    />
                    <Controller
                      name="hOPocPhone"
                      control={control}
                      rules={{ required: "HO POC Phone is required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          label="HO POC Phone"
                          type="text"
                          error={!!errors.hOPocPhone}
                          helperText={errors.hOPocPhone?.message}
                          fullWidth
                        />
                      )}
                    />
                    <Controller
                      name="hOPocAddress"
                      control={control}
                      rules={{ required: "HO Address is required" }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          label="HO Address"
                          error={!!errors.hOPocAddress}
                          helperText={errors.hOPocAddress?.message}
                          fullWidth
                        />
                      )}
                    />
                  </div>
      </FormSection>
    </FormLayout>
  );
};

export default VirtualOfficeForm;
