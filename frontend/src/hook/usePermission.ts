import { useAuth } from "../contexts/AuthContext";




export default function usePermission() {
    const { user } = useAuth();
    const permissionSet = new Set((user?.permissions || []).map((p) => p.toLowerCase()));
    const isCompanyAdmin = user?.is_cadmin === "1";
    const canAccess = (permission: string) => {
        if (!permission) return false;
        if (isCompanyAdmin) return true;
        return permissionSet.has(permission.toLowerCase());
    };

    const isCadmin = () => isCompanyAdmin;
    return { canAccess, isCadmin };
}