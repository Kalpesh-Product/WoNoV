import { useEffect, useRef, useState } from "react";
import { Dialog } from "@mui/material";
import { MdCheck, MdClose, MdRemove, MdAdd, MdUndo } from "react-icons/md";

const clamp = (value, minimum, maximum) => Math.min(Math.max(value, minimum), maximum);
const OUTPUT_SIZE = 400;

const ProfilePhotoCropDialog = ({ file, source, onClose, onRetry, onSave }) => {
  const frameRef = useRef(null);
  const imageRef = useRef(null);
  const dragRef = useRef(null);
  const [imageUrl, setImageUrl] = useState("");
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [frameSize, setFrameSize] = useState(400);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) return undefined;
    setDimensions({ width: 0, height: 0 });
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setError("");
    const url = URL.createObjectURL(file);
    const image = new Image();
    let active = true;
    image.onload = () => {
      if (!active) return;
      imageRef.current = image;
      setDimensions({ width: image.naturalWidth, height: image.naturalHeight });
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setError("");
    };
    image.onerror = () => {
      if (active) setError("This photo could not be opened. Choose another image.");
    };
    image.src = url;
    setImageUrl(url);
    return () => {
      active = false;
      imageRef.current = null;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    if (!file || !frameRef.current) return undefined;
    const frame = frameRef.current;
    const measure = () => setFrameSize(frame.clientWidth || 400);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [file]);

  const circleSize = frameSize * 0.82;
  const baseScale = dimensions.width && dimensions.height
    ? Math.max(circleSize / dimensions.width, circleSize / dimensions.height)
    : 1;
  const renderedWidth = dimensions.width * baseScale * zoom;
  const renderedHeight = dimensions.height * baseScale * zoom;
  const maxX = Math.max(0, (renderedWidth - circleSize) / 2);
  const maxY = Math.max(0, (renderedHeight - circleSize) / 2);
  const currentOffset = {
    x: clamp(offset.x, -maxX, maxX),
    y: clamp(offset.y, -maxY, maxY),
  };

  const changeZoom = (amount) => {
    const nextZoom = clamp(Math.round((zoom + amount) * 10) / 10, 1, 3);
    const nextMaxX = Math.max(0, (dimensions.width * baseScale * nextZoom - circleSize) / 2);
    const nextMaxY = Math.max(0, (dimensions.height * baseScale * nextZoom - circleSize) / 2);
    setZoom(nextZoom);
    setOffset((previous) => ({
      x: clamp(previous.x, -nextMaxX, nextMaxX),
      y: clamp(previous.y, -nextMaxY, nextMaxY),
    }));
  };

  const onPointerDown = (event) => {
    if (!dimensions.width) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, offset: currentOffset };
  };
  const onPointerMove = (event) => {
    if (!dragRef.current) return;
    setOffset({
      x: clamp(dragRef.current.offset.x + event.clientX - dragRef.current.x, -maxX, maxX),
      y: clamp(dragRef.current.offset.y + event.clientY - dragRef.current.y, -maxY, maxY),
    });
  };
  const onPointerUp = () => { dragRef.current = null; };

  const confirm = async () => {
    if (!imageRef.current || saving) return;
    setSaving(true);
    setError("");
    try {
      const cropSize = circleSize / (baseScale * zoom);
      const sourceX = (dimensions.width - cropSize) / 2 - currentOffset.x / (baseScale * zoom);
      const sourceY = (dimensions.height - cropSize) / 2 - currentOffset.y / (baseScale * zoom);
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      canvas.getContext("2d")?.drawImage(
        imageRef.current,
        sourceX, sourceY, cropSize, cropSize,
        0, 0, OUTPUT_SIZE, OUTPUT_SIZE,
      );
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
      if (!blob) throw new Error("Photo could not be adjusted. Please try again.");
      await onSave(new File([blob], "profile-photo.jpg", { type: "image/jpeg" }));
    } catch (saveError) {
      setError(saveError.message || "Photo could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={Boolean(file)}
      onClose={saving ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        backdrop: { sx: { bgcolor: "rgba(23, 32, 51, 0.8)", backdropFilter: "blur(2px)" } },
        paper: { sx: { bgcolor: "#171717", color: "#fff", borderRadius: 3, overflow: "hidden" } },
      }}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <button type="button" onClick={onClose} disabled={saving} aria-label="Close photo adjustment" className="shrink-0 text-white/80 hover:text-white">
          <MdClose size={25} />
        </button>
        <h2 className="flex-1 text-base font-pmedium">Drag the image to adjust</h2>
        <button type="button" onClick={onRetry} disabled={saving} className="inline-flex items-center gap-1 text-sm text-white/90 hover:text-white">
          <MdUndo size={22} /> {source === "camera" ? "Retake" : "Upload"}
        </button>
      </div>
      <div className="relative mx-auto w-[min(80vw,400px)]">
        <div
          ref={frameRef}
          role="application"
          aria-label="Drag photo to position it inside the circular crop"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="relative aspect-square overflow-hidden bg-[#101014] touch-none cursor-grab active:cursor-grabbing"
        >
          {imageUrl && dimensions.width > 0 && (
            <img
              src={imageUrl}
              alt="Photo crop preview"
              draggable={false}
              className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none"
              style={{
                width: renderedWidth,
                height: renderedHeight,
                transform: `translate(-50%, -50%) translate(${currentOffset.x}px, ${currentOffset.y}px)`,
              }}
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 rounded-full"
            style={{
              width: circleSize,
              height: circleSize,
              transform: "translate(-50%, -50%)",
              boxShadow: "0 0 0 100vmax rgba(0, 0, 0, 0.58)",
            }}
          />
        </div>
        <div className="absolute right-2 top-1/2 z-10 flex -translate-y-1/2 flex-col overflow-hidden rounded-xl bg-[#242424]">
          <button type="button" onClick={() => changeZoom(0.2)} disabled={zoom >= 3} aria-label="Zoom in" className="p-2 text-white disabled:opacity-40"><MdAdd size={24} /></button>
          <button type="button" onClick={() => changeZoom(-0.2)} disabled={zoom <= 1} aria-label="Zoom out" className="p-2 text-white disabled:opacity-40"><MdRemove size={24} /></button>
        </div>
      </div>
      {error && <p role="alert" className="px-4 pt-3 text-sm text-red-300">{error}</p>}
      <div className="flex justify-end px-7 pb-7 pt-3">
        <button type="button" onClick={confirm} disabled={!dimensions.width || saving} aria-label="Save adjusted photo" className="flex h-16 w-16 items-center justify-center rounded-full bg-[#14c768] text-white disabled:opacity-50">
          {saving ? "..." : <MdCheck size={28} />}
        </button>
      </div>
    </Dialog>
  );
};

export default ProfilePhotoCropDialog;
