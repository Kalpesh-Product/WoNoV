import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent } from "@mui/material";
import { MdCameraAlt, MdClose } from "react-icons/md";

const ProfilePhotoCameraDialog = ({ open, onClose, onCapture }) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!open) return undefined;

    let cancelled = false;
    setError("");
    setReady(false);

    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera is unavailable. Open the app on HTTPS or localhost.");
      return undefined;
    }

    navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => setError("Camera could not be started."));
        }
      })
      .catch(() => {
        if (!cancelled) setError("Camera access failed. Check your browser permission and try again.");
      });

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [open]);

  const capture = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) {
        setError("Photo could not be captured. Please try again.");
        return;
      }
      onCapture(new File([blob], "profile-photo.jpg", { type: "image/jpeg" }));
    }, "image/jpeg", 0.9);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{ backdrop: { sx: { bgcolor: "rgba(23, 32, 51, 0.8)", backdropFilter: "blur(2px)" } } }}
    >
      <DialogContent className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-pbold text-primary">Take photo</h2>
          <button type="button" onClick={onClose} aria-label="Close camera" className="text-slate-600">
            <MdClose size={22} />
          </button>
        </div>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          onLoadedMetadata={() => setReady(true)}
          className="w-full rounded-xl bg-slate-900"
        />
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button
          type="button"
          onClick={capture}
          disabled={!ready || Boolean(error)}
          className="self-center inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-white disabled:opacity-50"
        >
          <MdCameraAlt size={20} /> Capture photo
        </button>
      </DialogContent>
    </Dialog>
  );
};

export default ProfilePhotoCameraDialog;
