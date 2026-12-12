import { useFinanceNavigate as useNavigate } from "../financeDashboard1";
import React, { useEffect, useMemo, useRef } from "react";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Skeleton,
} from "@mui/material";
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
    <div className="border-default border-borderGray p-4 rounded-md text-center">
      <h2 className="font-pregular text-title text-primary mt-20 mb-10">
        Select Location
      </h2>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col items-center"
      >
        <div className="flex justify-center gap-4 mb-10 px-20 w-full">
          {/* Location Dropdown */}
          <FormControl className="w-1/2">
            <InputLabel>Select Building</InputLabel>
            <Controller
              name="location"
              control={control}
              render={({ field }) => (
                <Select {...field} label="Select Location">
                  <MenuItem value="" disabled>
                    Select Building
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
                </Select>
              )}
            />
          </FormControl>

          {/* Meeting Room Dropdown */}
          <FormControl className="w-1/2">
            <InputLabel>Select Unit</InputLabel>
            <Controller
              name="floor"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  label="Select Unit"
                  disabled={!selectedLocation}
                  value={field.value}
                  onChange={(event) => field.onChange(event.target.value)}
                >
                  <MenuItem value="">Select Unit</MenuItem>

                  {/* {units.map((unit) =>
                    unit.building.buildingName === selectedLocation ? (
                      <MenuItem key={unit._id} value={unit.unitNo}>
                        {unit.unitNo}
                      </MenuItem>
                    ) : (
                      <></>
                    )
                  )} */}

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
                </Select>
              )}
            />
          </FormControl>
        </div>

        <PrimaryButton
          title="Next"
          type="submit"
          fontSize="text-content"
          externalStyles="w-48 mb-20"
        />
      </form>
    </div>
  );
};

export default CheckAvailability;
