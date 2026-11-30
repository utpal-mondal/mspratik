
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Pencil, X } from "lucide-react";

type RightDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  width: string;
  onEdit?: () => void;
};

export default function RightDrawer({
  isOpen,
  onClose,
  title,
  children,
  width,
  onEdit,
}: RightDrawerProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle Escape key and background scroll
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!mounted || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className={`
        fixed inset-0 z-50
        transition-[opacity,visibility] ease-out
        ${isOpen ? "duration-300" : "duration-500"}
        ${
          isOpen
            ? "opacity-100 pointer-events-auto visible"
            : "opacity-0 pointer-events-none invisible"
        }
      `}
    >
      {/* Background Overlay */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />

      {/* Right Side Drawer */}
      <div
        className={`
          absolute top-0 right-0
          h-full ${width}
          flex flex-col
          bg-white shadow-2xl
          transform-gpu
          will-change-transform
          transition-transform ease-out
          ${isOpen ? "duration-300" : "duration-500"}
          ${
            isOpen
              ? "translate-x-0"
              : "translate-x-full"
          }
        `}
      >
        {/* Drawer Header */}
        <div className="flex h-14 shrink-0 items-center justify-start gap-4 border-b border-gray-200 px-5">

          {/* Close Button - Left */}
          <button
            type="button"
            onClick={onClose}
            className="
              flex items-center justify-center
              rounded-md p-1.5
              text-gray-400
              transition-colors duration-200
              hover:bg-gray-100
              hover:text-gray-700
            "
            aria-label="Close drawer"
          >
            <X size={20} strokeWidth={1.8} />
          </button>

          {/* Title - Next to Close Button */}
          <h3 className="text-base font-semibold text-gray-800">
            {title}
          </h3>
        </div>

        {/* Drawer Content */}
        <div className="flex flex-1 flex-col overflow-hidden">

          {/* Edit Button */}
          {onEdit && (
            <div className="flex shrink-0 items-center justify-end px-5 pt-3">
              <button
                type="button"
                onClick={onEdit}
                className="
                  flex items-center gap-1.5
                  rounded-md bg-blue-600
                  px-4 py-2
                  text-sm font-medium text-white
                  transition-colors
                  hover:bg-blue-500
                "
              >
                <Pencil size={14} />
                Edit
              </button>
            </div>
          )}

          {/* Body */}
          <div className="flex-1 overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
