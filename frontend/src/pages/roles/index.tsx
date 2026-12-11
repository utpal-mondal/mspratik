import { useEffect, useState, useMemo } from "react";
import { toast } from "react-toastify";
import Head from "next/head";
import {
  Shield,
  Plus,
  Edit2,
  Trash2,
  Search,
  UsersRound,
  Ban,
} from "lucide-react";
import usePermission from "@/hook/usePermission";
import AccessDenied from "@/components/AccessDenied";
import { settingsApi } from "@/lib/api";
import RoleModal from "./(component)/RoleModal";
import DeleteConfirmationModal from "./(component)/DeleteConfirmationModal";
import withAuth from "@/components/withAuth";
// import withAuth from "../../../components/withAuth";
// import usePermission from "../../../hook/usePermission";
// import AccessDenied from "../../../components/AccessDenied";
// import RoleModal from "./(component)/RoleModal";
// import DeleteConfirmationModal from "./(component)/DeleteConfirmationModal";
// import { settingsApi } from "../../../lib/api";

interface BackendPermission {
  id: number;
  name: string;
  guard_name: string;
  created_at: string;
  updated_at: string;
}

interface BackendRole {
  id: number;
  name: string;
  guard_name: string;
  company_id: number;
  is_default: boolean;
  created_at: string;
  updated_at: string;
  permissions: BackendPermission[];
}

interface Role {
  id: number;
  name: string;
  description: string;
  is_default: boolean;
  permissions: number[];
  userCount: number;
  color: string;
}

const RolesPage = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);
  const [roleName, setRoleName] = useState("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<number | null>(null);
  const [allPermissions, setAllPermissions] = useState<{ category: string; permissions: { id: number; name: string }[] }[]>([]);
  const { canAccess } = usePermission();

  if (!canAccess("roles.view")) {
    return <AccessDenied />;
  }

  const getAllRolesData = async () => {
    try {
      const res = await settingsApi.getRoles();
      console.log("API response:", res);
      if (res && res.data && Array.isArray(res.data)) {
        const formattedRoles = res.data
          .filter((role: BackendRole) => role != null)
          .map((role: BackendRole) => ({
            id: role.id,
            name: role.name,
            description: role.name,
            is_default: role.is_default,
            permissions: role.permissions && Array.isArray(role.permissions) ? role.permissions.map((p) => p.id) : [],
            userCount: 0,
            color: "bg-gray-500",
          }));
        console.log("Roles formatted:", formattedRoles);
        setRoles(formattedRoles);
      } else {
        console.log("No valid data in response:", res);
        setRoles([]);
      }
    } catch (error) {
      console.error("Error fetching roles:", error);
      setRoles([]);
    }
  };

  const fetchPermissions = async () => {
    try {
      const res = await settingsApi.getPermissions();
      if (res?.data && Array.isArray(res.data)) {
        console.log("Permissions fetched:", res.data);
        setAllPermissions(res.data);
      }
    } catch (error) {
      console.error("Error fetching permissions:", error);
    }
  };

  // Create a permission ID to name map
  const permissionMap = useMemo(() => {
    const map: Record<number, string> = {};
    allPermissions.forEach(category => {
      if (category && category.permissions && Array.isArray(category.permissions)) {
        category.permissions.forEach(permission => {
          if (permission) {
            map[permission.id] = permission.name;
          }
        });
      }
    });
    console.log("Permission map built:", map);
    return map;
  }, [allPermissions]);

  useEffect(() => {
    getAllRolesData();
    fetchPermissions();
  }, []);

  const filteredRoles = (roles || []).filter(
    (role) =>
      role &&
      (role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        role.description.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  const handleEdit = (role: Role) => {
    setEditingRole(role);
    setSelectedPermissions(role.permissions || []);
    setRoleName(role.name);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingRole(null);
    setSelectedPermissions([]);
    setRoleName("");
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (editingRole) {
      try {
        const res = await settingsApi.updateRole(
          editingRole.id,
          roleName,
          selectedPermissions,
        );

        if (res?.data) {
          setRoles(
            roles.map((role) =>
              role.id === editingRole.id
                ? { ...role, name: roleName, permissions: selectedPermissions }
                : role,
            ),
          );
          toast.success("Role updated successfully");
        }
      } catch (error: any) {
        console.error("Error updating role:", error);
        toast.error(error?.response?.data?.message || "Failed to update role");
        return;
      }
    } else {
      try {
        const res = await settingsApi.createRole(
          roleName || "New Role",
          selectedPermissions,
        );
        if (res?.data) {
          const newRole = {
            id: res.data.id,
            name: res.data.name,
            description: res.data.name,
            is_default: res.data.is_default,
            permissions: selectedPermissions,
            userCount: 0,
            color: "bg-purple-500",
          };
          setRoles([...roles, newRole]);
          toast.success("Role created successfully");
        }
      } catch (error: any) {
        console.error("Error creating role:", error);
        toast.error(error?.response?.data?.message || "Failed to create role");
        return;
      }
    }
    setIsModalOpen(false);
    setEditingRole(null);
    setSelectedPermissions([]);
    setRoleName("");
  };

  const handleDelete = (roleId: number) => {
    setRoleToDelete(roleId);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!roleToDelete) return;
    try {
      await settingsApi.deleteRole(roleToDelete);
      setRoles(roles.filter((role) => role.id !== roleToDelete));
      toast.success("Role deleted successfully");
    } catch (error: any) {
      console.error("Error deleting role:", error);
      toast.error(error?.response?.data?.message || "Failed to delete role");
    } finally {
      setIsDeleteModalOpen(false);
      setRoleToDelete(null);
    }
  };

  const getPermissionLabel = (permId: number) => {
    const permissionName = permissionMap[permId];
    if (!permissionName) return `ID: ${permId}`;

    const [resource, action] = permissionName.split(".");
    const actionLabels: Record<string, string> = {
      view: "View",
      create: "Create",
      edit: "Edit",
      delete: "Delete",
    };
    const resourceLabels: Record<string, string> = {
      "company-details": "Company Details",
      "user-management": "User Management",
      roles: "Roles",
      "loading-point": "Loading Points",
      "unloading-point": "Unloading Points",
      vehicle: "Vehicles",
      gps: "GPS",
      driver: "Drivers",
      broker: "Brokers",
      "broker-rate-chart": "Broker Rate Chart",
      consignor: "Consignors",
      vessel: "Vessels",
      product: "Products",
      pump: "Pumps",
      client: "Clients",
      "client-rate-chart": "Client Rate Chart",
      cargo: "Cargos",
      route: "Routes",
      folio: "Cash Adv. Folio",
      firm: "Firm",
      branch: "Branch",
    };
    if (actionLabels[action] && resourceLabels[resource]) {
      return `${actionLabels[action]} ${resourceLabels[resource]}`;
    }

    return permissionName;
  };

  return (
    <>
      <Head>
        <title>Roles | Pratik Transport</title>
        <meta name="description" content="Manage roles and permissions" />
      </Head>

      <main className="flex-1 bg-[#F1F4FB] p-3 sm:p-4 lg:p-5">
        <div className="mx-auto border border-[#E1E8F5] bg-gradient-to-br from-white via-[#F7F9FF] to-[#EDF3FF] p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-[0_4px_12px_rgba(37,99,235,0.24)]">
                <Shield size={23} strokeWidth={2} />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#0B1736]">
                  Roles
                </h1>
                <p className="mt-0.5 text-xs text-[#667697] sm:text-sm">
                  Manage user roles and their permissions
                </p>
              </div>
            </div>
            {canAccess("roles.create") && (
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <Plus size={16} />
                <span>Add Role</span>
              </button>
            )}
          </div>

          <div className="mb-4 p-3 backdrop-blur-sm sm:p-4">
            <div className="relative">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667697]"
                size={16}
              />
              <input
                type="text"
                placeholder="Search roles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#D8E1F1] bg-white pl-10 pr-3 text-sm text-[#0B1736] shadow-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredRoles.length > 0 ? (
              filteredRoles.map((role) => (
                <div
                  key={role.id}
                  className="h-full rounded-xl border border-[#E1E8F4] bg-white/90 p-4 shadow-[0_2px_8px_rgba(15,42,71,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                        <Shield size={22} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold leading-4 text-[#0B1736]">
                          {role.name}
                        </h3>
                        <p className="mt-0.5 truncate text-xs text-[#667697]">
                          {role.description}
                        </p>
                      </div>
                    </div>
                    {!role.is_default &&
                      (canAccess("roles.edit") || canAccess("roles.delete")) && (
                        <div className="flex shrink-0 items-center gap-1.5">
                          {canAccess("roles.edit") && (
                            <button
                              type="button"
                              aria-label={`Edit ${role.name}`}
                              onClick={() => handleEdit(role)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E1E8F4] bg-[#F5F7FC] text-[#52627D] transition-colors hover:bg-blue-50 hover:text-blue-700"
                            >
                              <Edit2 size={14} />
                            </button>
                          )}
                          {canAccess("roles.delete") && (
                            <button
                              type="button"
                              aria-label={`Delete ${role.name}`}
                              onClick={() => handleDelete(role.id)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-100 bg-rose-50 text-rose-500 transition-colors hover:bg-rose-100 hover:text-rose-700"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      )}
                  </div>

                  {role.permissions.length > 0 ? (
                    <>
                      <div className="flex flex-wrap gap-1.5">
                        {role.permissions.slice(0, 3).map((permissionId) => (
                          <span
                            key={permissionId}
                            className="rounded-full bg-[#E8EEFF] px-2.5 py-0.5 text-[10px] font-medium leading-tight text-blue-700"
                          >
                            {getPermissionLabel(permissionId)}
                          </span>
                        ))}
                        {role.permissions.length > 3 && (
                          <span className="rounded-full bg-[#DDE6FF] px-2.5 py-0.5 text-[10px] font-semibold leading-tight text-blue-800">
                            +{role.permissions.length - 3} more
                          </span>
                        )}
                      </div>
                      <div className="mt-3 flex items-center gap-1.5 border-t-2 border-[#E8EDF5] pt-2.5 text-xs text-[#667697]">
                        <UsersRound size={15} className="shrink-0 text-[#74839D]" />
                        <span>{role.permissions.length} permissions assigned</span>
                      </div>
                    </>
                  ) : (
                    <div className="mt-4 flex items-center gap-1.5 text-xs text-[#667697]">
                      <Ban size={16} className="shrink-0 text-[#74839D]" />
                      <span>No permission assigned</span>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="col-span-full rounded-2xl border border-dashed border-[#CFD9EA] bg-white/70 px-6 py-12 text-center text-sm text-[#667697]">
                No roles found
              </div>
            )}
          </div>
        </div>

        <RoleModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingRole(null);
            setSelectedPermissions([]);
            setRoleName("");
          }}
          onSave={handleSave}
          editingRole={editingRole}
          roleName={roleName}
          setRoleName={setRoleName}
          selectedPermissions={selectedPermissions}
          setSelectedPermissions={setSelectedPermissions}
          allPermissions={allPermissions}
          getPermissionLabel={getPermissionLabel}
        />

        <DeleteConfirmationModal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setRoleToDelete(null);
          }}
          onConfirm={confirmDelete}
          title="Delete Role"
          message="Are you sure you want to delete this role? This action cannot be undone."
        />
      </main>
    </>
  );
};

export default withAuth(RolesPage);
