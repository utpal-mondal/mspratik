import type { ReactNode } from "react";
import usePermission from "@/hook/usePermission";

interface PermissionGateProps {
  permission: string;
  children: ReactNode;
}

export default function PermissionGate({
  permission,
  children,
}: PermissionGateProps) {
  const { canAccess } = usePermission();
  return canAccess(permission) ? <>{children}</> : null;
}
