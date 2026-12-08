
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Pencil, X } from "lucide-react";
import usePermission from "@/hook/usePermission";

let openDrawerCount = 0;
let originalBodyOverflow = "";

const lockBodyScroll = () => {
  if (openDrawerCount === 0) {
    originalBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  openDrawerCount += 1;

  return () => {
    openDrawerCount -= 1;
    if (openDrawerCount === 0) {
      document.body.style.overflow = originalBodyOverflow;
      originalBodyOverflow = "";
    }
  };
};

type RightDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  width: string;
  contentClassName?: string;
  onEdit?: () => void;
  editPermission?: string;
};

export default function RightDrawer({
  isOpen,
  onClose,
  title,
  children,
  width,
  contentClassName,
  onEdit,
  editPermission,
}: RightDrawerProps) {
  const [mounted, setMounted] = useState(false);
  const { canAccess } = usePermission();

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
    const unlockBodyScroll = lockBodyScroll();

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      unlockBodyScroll();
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
        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-gray-200 px-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-3 sm:gap-6">
            <button
              type="button"
              onClick={onClose}
              className="
                -ml-2 sm:-ml-3 flex shrink-0 items-center justify-center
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
            <h3 className="truncate text-base font-semibold text-gray-800">
              {title}
            </h3>
          </div>
          {onEdit && (!editPermission || canAccess(editPermission)) && (
            <button
              type="button"
              onClick={onEdit}
              className="
                flex shrink-0 items-center gap-1.5
                rounded-md bg-blue-600
                px-3 py-1.5
                text-sm font-medium text-white
                transition-colors
                hover:bg-blue-500
              "
            >
              <Pencil size={14} />
              Edit
            </button>
          )}
        </div>

        {/* Drawer Content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className={`flex-1 overflow-y-auto ${contentClassName ?? ""}`}>
            {children}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
