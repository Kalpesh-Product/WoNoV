import { useFinanceNavigate as useNavigate } from "../financeDashboard1";
import React, { useEffect, useMemo, useRef } from "react";
import {
  InputAdornment,
  MenuItem,
  Skeleton,
  TextField,
} from "@mui/material";
import { MdLocationOn, MdApartment, MdArrowForward } from "react-icons/md";

const selectSx = {
  "& .booking-field-icon, & .MuiSelect-icon": {
    color: "#64748b",
    transition: "color 150ms ease",
  },
  "& .MuiOutlinedInput-root": {
    minHeight: 42,
    borderRadius: "10px",
    backgroundColor: "#fff",
    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.06)",
    "& fieldset": { borderColor: "#cbd5e1" },
    "&:hover fieldset": { borderColor: "#0A2472" },
    "&.Mui-focused fieldset": { borderColor: "#0A2472" },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: "#0A2472" },
  "& .MuiOutlinedInput-root.Mui-focused .booking-field-icon, & .MuiOutlinedInput-root.Mui-focused .MuiSelect-icon": {
    color: "#0A2472",
  },
  "&.booking-select-active .MuiInputLabel-root, &.booking-select-active .booking-field-icon, &.booking-select-active .MuiSelect-icon": {
    color: "#0A2472",
  },
};
import PrimaryButton from "../../../../components/PrimaryButton";
import { Controller, useForm } from "react-hook-form";
import { useLocation } from "react-router-dom";
import useAxiosPrivate from "../../../../hooks/useAxiosPrivate";
import { useMutation, useQuery } from "@tanstack/react-query";

const CheckAvailability = ({ landlord }) => {
  const navigate = useNavigate();
  const currentLocation = useLocation();
  const axios = useAxiosPrivate();
  const entityMatch = currentLocation.pathname.match(
    /\/finance-dashboard1?\/(mustaro|dempo|stc|dtc)(?=\/|$)/,
  );
  const entity = entityMatch?.[1] || "stc";

  const { control, handleSubmit, watch, setValue } = useForm({
    defaultValues: {
      location: "",
      floor: "",
    },
  });

  const selectedLocation = watch("location");
  const selectedUnit = watch("floor");

  // Fetch Work Locations

  const {
    data: units = [],
    isLoading: locationsLoading,
    error: locationsError,
  } = useQuery({
    queryKey: ["units"],
    queryFn: async () => {
      const response = await axios.get("/api/company/fetch-simple-units");

      return response.data;
    },
  });

  const isDempoBuilding = (name = "") =>
    name.toLowerCase().includes("dempo");
  const isSunteckBuilding = (name = "") =>
    name.toLowerCase().includes("sunteck");

  const filteredUnits = useMemo(() => {
    return units.filter((unit) => {
      const buildingName = unit.building?.buildingName || "";
      const unitNo = String(unit.unitNo || "").trim();
      if ((entity === "dtc" || entity === "dempo")) {
        return isDempoBuilding(buildingName) && ["002", "004"].includes(unitNo);
      }
      // STC: keep both Sunteck and Dempo; Dempo only 503 & 706; Sunteck unchanged
      if (isDempoBuilding(buildingName)) {
        return ["503", "706"].includes(unitNo);
      }
      if (isSunteckBuilding(buildingName)) {
        return true;
      }
      return false;
    });
  }, [units, entity]);

  const selectedUnitId = useMemo(() => {
    if (!selectedUnit || !selectedLocation) return null;
    const unit = filteredUnits.find(
      (item) =>
        item.unitNo === selectedUnit &&
        item.building?.buildingName === selectedLocation
    );
    return unit ? unit._id : null;
  }, [selectedUnit, selectedLocation, filteredUnits]);

  const uniqueBuildings = Array.from(
    new Map(
      filteredUnits.length > 0
        ? filteredUnits.map((loc) => [
            loc.building?._id ?? `unknown-${loc.unitNo}`,
            loc.building?.buildingName ?? "Unknown Building",
          ])
        : []
    ).entries()
  );

  useEffect(() => {
    if (entity !== "dtc" && entity !== "dempo") return;
    const dempo = uniqueBuildings.find(([, name]) => isDempoBuilding(name));
    if (dempo && selectedLocation !== dempo[1]) {
      setValue("location", dempo[1], { shouldValidate: true });
      setValue("floor", "");
    }
  }, [entity, uniqueBuildings, selectedLocation, setValue]);

  const onSubmit = (data) => {
    const { location, floor } = data;
      const landlordUnitRoute = currentLocation.pathname.includes(
      "/mix-bag/collection-payments"
    )
      ? "/app/dashboard/finance-dashboard/mix-bag/collection-payments/landlord-payments-unit"
      : "/app/dashboard/finance-dashboard/finance/landlord-payments-unit";

    navigate(
      `${landlordUnitRoute}?location=${location}&floor=${floor}`,
      {
        state: {
          unitId: selectedUnitId,
        },
      }
    );
  };

  return (
    <section className="rounded-2xl border border-[#e3e9f1] bg-white px-5 py-6 text-center shadow-[0_6px_20px_rgba(15,23,42,0.06)] sm:px-8">
      <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0A2472] text-white shadow-md shadow-[#0A2472]/20">
        <MdLocationOn size={23} aria-hidden="true" />
      </div>
      <h2 className="font-pregular text-title text-primary">
        Select Location
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Choose a location and unit to view landlord payments.
      </p>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mx-auto mt-5 flex max-w-5xl flex-col items-center"
      >
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
          {/* Location Dropdown */}
          <Controller
            name="location"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Select Location"
                fullWidth
                select
                size="small"
                className={field.value ? "booking-select-active" : ""}
                sx={selectSx}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MdLocationOn className="booking-field-icon" size={18} />
                    </InputAdornment>
                  ),
                }}
              >
                <MenuItem value="" disabled>
                  Select Location
                </MenuItem>
                {locationsLoading ? (
                  <MenuItem disabled>
                    <Skeleton variant="text" width={100} />
                  </MenuItem>
                ) : locationsError ? (
                  <MenuItem disabled>Error fetching units</MenuItem>
                ) : (
                  uniqueBuildings.map(([id, name]) => (
                    <MenuItem key={id} value={name}>
                      {name}
                    </MenuItem>
                  ))
                )}
              </TextField>
            )}
          />

          {/* Unit Dropdown */}
          <Controller
            name="floor"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Select Unit"
                fullWidth
                select
                size="small"
                className={field.value ? "booking-select-active" : ""}
                sx={selectSx}
                disabled={!selectedLocation}
                onChange={(event) => field.onChange(event.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MdApartment className="booking-field-icon" size={18} />
                    </InputAdornment>
                  ),
                }}
              >
                <MenuItem value="" disabled>
                  Select Unit
                </MenuItem>
                {filteredUnits
                  .filter(
                    (unit) =>
                      unit.building &&
                      unit.building.buildingName === selectedLocation
                  )
                  .map((unit) => (
                    <MenuItem key={unit._id} value={unit.unitNo}>
                      {unit.unitNo}
                    </MenuItem>
                  ))}
              </TextField>
            )}
          />
        </div>

        <PrimaryButton
          title="Next"
          type="submit"
          icon={MdArrowForward}
          iconPosition="end"
          fontSize="text-content"
          externalStyles="mt-5 w-40 !bg-primary"
        />
      </form>
    </section>
  );
};

export default CheckAvailability;
