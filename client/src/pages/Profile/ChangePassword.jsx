import React, { useState } from "react";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import PrimaryButton from "../../components/PrimaryButton";
import useAuth from "../../hooks/useAuth";
import { toast } from "sonner";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { MdLockOutline } from "react-icons/md";
import "../../components/Forms/FormLayout.css";

const passwordFieldSx = {
  "& .MuiOutlinedInput-root": {
    height: 38,
    borderRadius: "8px",
    backgroundColor: "#fff",
    "& fieldset": { borderColor: "#94a3b8" },
    "&:hover fieldset": { borderColor: "#1e3d73" },
    "&.Mui-focused fieldset": { borderColor: "#1e3d73" },
  },
  "& .MuiOutlinedInput-root.Mui-disabled": {
    backgroundColor: "#f5f7fa",
    "& fieldset": { borderColor: "#cbd5e1" },
  },
};

const ChangePassword = ({ pageTitle }) => {
  const { auth } = useAuth();
  const axios = useAxiosPrivate();
  const getPasswordPreviewStorageKey = (employeeId) =>
    employeeId ? `employee-password-preview:${employeeId}` : "";
  const userDepartments = auth?.user?.departments || [];
  const roleTitles =
    auth?.user?.role?.map((role) => role?.roleTitle?.toLowerCase()) || [];
  const canChangePassword =
    userDepartments.some((dept) => dept?.name?.trim().toLowerCase() === "tech") ||
    roleTitles.some((roleTitle) => roleTitle?.includes("tech employee"));
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [passwordVerified, setPasswordVerified] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const handleChange = (field, value) => {
    setFormData((prevData) => ({
      ...prevData,
      [field]: value,
    }));
    if (field === "currentPassword") {
      setPasswordVerified(false);
    }
    setErrorMessage(""); // Clear errors on input change
    setSuccessMessage(""); // Clear success message on input change
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const getPasswordFieldProps = (field, disabled) => ({
    id: `change-password-${field}`,
    name: field,
    autoComplete: field === "currentPassword" ? "current-password" : "new-password",
    type: showPasswords[field] ? "text" : "password",
    disabled,
    InputProps: {
      endAdornment: (
        <InputAdornment position="end">
          <IconButton
            aria-label={`toggle ${field}`}
            onClick={() => togglePasswordVisibility(field)}
            edge="end"
            size="small"
            disabled={disabled}
          >
            {showPasswords[field] ? <VisibilityOff /> : <Visibility />}
          </IconButton>
        </InputAdornment>
      ),
    },
  });

  const handlePasswordCheck = async () => {
    try {
      if (!formData.currentPassword) {
        setErrorMessage("Please provide your current password");
        return;
      }
      const response = await axios.post("/api/users/check-password", {
        currentPassword: formData.currentPassword,
      });
      toast.success(response.data.message);
      setPasswordVerified(true);
    } catch (error) {
      toast.error(error.response.data.message);
    }
  };

  const handlePasswordChange = async () => {
    try {
      const { currentPassword, newPassword, confirmPassword } = formData;

      // Validate inputs
      if (!currentPassword || !newPassword || !confirmPassword) {
        setErrorMessage("All fields are required.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMessage("New password and confirm password do not match.");
        return;
      }
      if (newPassword.length < 8) {
        setErrorMessage("New password must be at least 8 characters long.");
        return;
      }

      // Simulate password change success
      const response = await axios.post("/api/users/update-password", {
        newPassword: formData.newPassword,
        confirmPassword: formData.confirmPassword,
      });
      const nextPasswordPreview = response?.data?.passwordPreview || formData.newPassword;
      if (auth?.user?.empId) {
        sessionStorage.setItem(
          getPasswordPreviewStorageKey(auth.user.empId),
          nextPasswordPreview,
        );
      }
      setSuccessMessage("Password changed successfully!");
      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordVerified(false);
    } catch (error) {
      toast.error(error.response.data.message);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,0.10)] sm:p-5">
      <header className="shared-form-hero mb-5" style={{ borderBottom: "1px solid #e5e7eb" }}>
        <div className="shared-form-hero-icon" aria-hidden="true">
          <MdLockOutline />
        </div>
        <h1>Change password</h1>
      </header>

      <form
        id="change-password-form"
        className="w-full"
        autoComplete="on"
        onSubmit={(event) => {
          event.preventDefault();
          if (canChangePassword && passwordVerified) handlePasswordChange();
        }}
      >
        <input
          type="text"
          name="username"
          autoComplete="username"
          value={auth?.user?.email || auth?.user?.empId || ""}
          readOnly
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
        />

        <div className="flex flex-col gap-4">
          <div className="flex min-w-0 flex-col gap-4">
            <div>
              <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                <TextField
                  size="small"
                  label="Current Password"
                  {...getPasswordFieldProps("currentPassword", !canChangePassword || passwordVerified)}
                  value={formData.currentPassword}
                  onChange={(event) => handleChange("currentPassword", event.target.value)}
                  sx={{
                    ...passwordFieldSx,
                    "& .MuiOutlinedInput-root:not(.Mui-disabled) .MuiOutlinedInput-input": {
                      backgroundColor: "#e8f1ff",
                      borderRadius: "8px 0 0 8px",
                    },
                    "& input:-webkit-autofill": {
                      WebkitBoxShadow: "0 0 0 1000px #e8f1ff inset",
                    },
                  }}
                  fullWidth
                  required
                />
                {!passwordVerified && (
                  <PrimaryButton
                    title="Verify"
                    type="button"
                    handleSubmit={handlePasswordCheck}
                    disabled={!canChangePassword}
                    className="h-10 justify-self-start rounded-lg"
                  />
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <TextField
                  size="small"
                  label="New Password"
                  {...getPasswordFieldProps("newPassword", !canChangePassword || !passwordVerified)}
                  value={formData.newPassword}
                  onChange={(event) => handleChange("newPassword", event.target.value)}
                  sx={passwordFieldSx}
                  fullWidth
                  required
                />
              </div>
              <div>
                <TextField
                  size="small"
                  label="Confirm Password"
                  {...getPasswordFieldProps("confirmPassword", !canChangePassword || !passwordVerified)}
                  value={formData.confirmPassword}
                  onChange={(event) => handleChange("confirmPassword", event.target.value)}
                  sx={passwordFieldSx}
                  fullWidth
                  required
                />
              </div>
            </div>
          </div>

          <aside className="w-full">
            <div className="rounded-xl bg-[#eaf2ff] px-4 py-3">
              <h2 className="mb-2 text-base font-pmedium text-[#1e3d73]">Password Requirements</h2>
              <ul className="space-y-2 text-[13px] leading-5 text-slate-800">
                <li className="flex items-start gap-2.5"><span aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-slate-500" />Must be at least 8 characters long.</li>
                <li className="flex items-start gap-2.5"><span aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-slate-500" />Should include both uppercase and lowercase letters.</li>
                <li className="flex items-start gap-2.5"><span aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-slate-500" />Must contain at least one number or special character.</li>
              </ul>
            </div>
          </aside>
        </div>

        {errorMessage && <p role="alert" className="mt-4 text-sm text-red-600">{errorMessage}</p>}
        {successMessage && <p role="status" className="mt-4 text-sm text-green-700">{successMessage}</p>}

        <div className="mt-4 flex justify-end border-t border-slate-200 pt-4">
          <PrimaryButton
            title="Submit"
            type="submit"
            disabled={!canChangePassword || !passwordVerified}
            className="h-10 rounded-lg"
          />
        </div>
      </form>
    </div>
  );
};

export default ChangePassword;
