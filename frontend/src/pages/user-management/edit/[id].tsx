import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import { ArrowLeft, Save, Building2, User, Mail, Globe, Bell, Shield } from "lucide-react";
import usePermission from "@/hook/usePermission";
import { settingsApi } from "@/lib/api";
import AccessDenied from "@/components/AccessDenied";
import { SearchableDropdown } from "@/components/ui/SearchableDropdown";
import withAuth from "@/components/withAuth";
import { scrollToFirstError } from "@/utils/scrollToError";
// import withAuth from "../../../../components/withAuth";
// import usePermission from "../../../../hook/usePermission";
// import AccessDenied from "../../../../components/AccessDenied";
// import { settingsApi } from "../../../../lib/api";
// import { SearchableDropdown } from "../../../../components/ui/SearchableDropdown";

const EditUserPage = () => {
  const router = useRouter();
  const { id } = router.query;
  const { canAccess } = usePermission();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [roles, setRoles] = useState<{ id: number; name: string }[]>([]);
  const [selectedRole, setSelectedRole] = useState<{ id: number; name: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    phoneNumber: "",
    language: "English",
    portalNotifications: false,
    allowedIPs: false,
  });

  useEffect(() => {
    if (!id) return;
    const fetchUser = async () => {
      try {
        setLoading(true);
        const res = await settingsApi.getUserById(Number(id));
        if (res?.data) {
          const user = res.data;
          setFormData((prev) => ({
            ...prev,
            firstName: user.fname || "",
            lastName: user.lname || "",
            username: user.username || "",
            email: user.email || "",
            phoneNumber: user.phone_number || "",
            language: user.language === "nl" ? "Dutch" : "English",
            portalNotifications: user.receive_notify || false,
            allowedIPs: user.login_allowed_ip || false,
          }));
          if (user.role_id) {
            setSelectedRole({ id: user.role_id, name: user.role_name || "" });
          }
        }
      } catch (error) {
        console.error("Error fetching user:", error);
        toast.error("Failed to fetch user");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const rolesRes = await settingsApi.getRoles();
        if (rolesRes?.data) {
          setRoles(rolesRes.data);
        }
      } catch (error) {
        console.error("Error fetching roles:", error);
      }
    };
    fetchRoles();
  }, []);

  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!formData.firstName.trim()) {
      errors.firstName = "First name is required";
    } else if (formData.firstName.length > 30) {
      errors.firstName = "First name must be less than 30 characters";
    }

    if (!formData.lastName.trim()) {
      errors.lastName = "Last name is required";
    } else if (formData.lastName.length > 30) {
      errors.lastName = "Last name must be less than 30 characters";
    }

    if (!formData.username.trim()) {
      errors.username = "Username is required";
    } else if (formData.username.length > 30) {
      errors.username = "Username must be less than 30 characters";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (formData.email.length > 50) {
      errors.email = "Email must be less than 50 characters";
    }

    if (formData.phoneNumber && formData.phoneNumber.length > 20) {
      errors.phoneNumber = "Phone number must be less than 20 characters";
    }

    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    setFieldErrors({});

    // Client-side validation
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      scrollToFirstError();
      return;
    }

    try {
      setSaving(true);

      await settingsApi.updateUser(Number(id), {
        fname: formData.firstName,
        lname: formData.lastName,
        username: formData.username,
        email: formData.email,
        phone_number: formData.phoneNumber,
        language: formData.language === "English" ? "en" : "nl",
        receive_notify: formData.portalNotifications,
        login_allowed_ip: formData.allowedIPs,
        role_id: selectedRole?.id || 0,
      });

      toast.success("User updated successfully");
      router.push("/user-management");
    } catch (error: any) {
      console.error("Error updating user:", error);
      if (error.response?.data?.field) {
        setFieldErrors({ [error.response.data.field]: error.response.data.message });
        scrollToFirstError();
      } else {
        toast.error("Failed to update user");
      }
    } finally {
      setSaving(false);
    }
  };

  if (!canAccess("user-management.edit")) {
    return <AccessDenied />;
  }

  if (loading) {
    return (
      <main className="flex-1 p-2 md:p-8 flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading user...</p>
      </main>
    );
  }

  return (
    <>
      <Head>
        <title>Edit User | Pratik Transport</title>
        <meta name="description" content="Edit user" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-4">
                <Link
                  href="/user-management"
                  className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <ArrowLeft size={20} />
                </Link>
                <h1 className="text-xl font-semibold text-gray-900">Edit User</h1>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  <User size={20} className="text-gray-500" />
                  Personal Information
                </h2>
              </div>
              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <label htmlFor="firstName" className="block text-[15px] font-medium text-gray-700 mb-2">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => {
                        setFormData({ ...formData, firstName: e.target.value });
                        if (fieldErrors.firstName) {
                          setFieldErrors({ ...fieldErrors, firstName: "" });
                        }
                      }}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-sm ${fieldErrors.firstName ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"}`}
                      placeholder="Enter first name"
                    />
                    {fieldErrors.firstName && (
                      <p data-field-error className="mt-1 text-xs text-red-600">{fieldErrors.firstName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="lastName" className="block text-[15px] font-medium text-gray-700 mb-2">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => {
                        setFormData({ ...formData, lastName: e.target.value });
                        if (fieldErrors.lastName) {
                          setFieldErrors({ ...fieldErrors, lastName: "" });
                        }
                      }}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-sm ${fieldErrors.lastName ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"}`}
                      placeholder="Enter last name"
                    />
                    {fieldErrors.lastName && (
                      <p data-field-error className="mt-1 text-xs text-red-600">{fieldErrors.lastName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="phoneNumber" className="block text-[15px] font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      id="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={(e) => {
                        setFormData({ ...formData, phoneNumber: e.target.value });
                        if (fieldErrors.phoneNumber) {
                          setFieldErrors({ ...fieldErrors, phoneNumber: "" });
                        }
                      }}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-sm ${fieldErrors.phoneNumber ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"}`}
                      placeholder="Enter phone number"
                    />
                    {fieldErrors.phoneNumber && (
                      <p data-field-error className="mt-1 text-xs text-red-600">{fieldErrors.phoneNumber}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  <Shield size={20} className="text-gray-500" />
                  Account Credentials
                </h2>
              </div>
              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <label htmlFor="username" className="block text-[15px] font-medium text-gray-700 mb-2">
                      Username <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="username"
                      value={formData.username}
                      onChange={(e) => {
                        setFormData({ ...formData, username: e.target.value });
                        if (fieldErrors.username) {
                          setFieldErrors({ ...fieldErrors, username: "" });
                        }
                      }}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-sm ${fieldErrors.username ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"}`}
                      placeholder="Enter username"
                    />
                    {fieldErrors.username && (
                      <p data-field-error className="mt-1 text-xs text-red-600">{fieldErrors.username}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-[15px] font-medium text-gray-700 mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (fieldErrors.email) {
                          setFieldErrors({ ...fieldErrors, email: "" });
                        }
                      }}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-sm ${fieldErrors.email ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"}`}
                      placeholder="Enter email address"
                    />
                    {fieldErrors.email && (
                      <p data-field-error className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  <Building2 size={20} className="text-gray-500" />
                  Access & Permissions
                </h2>
              </div>
              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-[15px] font-medium text-gray-700 mb-2">
                      Role
                    </label>
                    <SearchableDropdown
                      options={roles}
                      value={selectedRole}
                      onChange={setSelectedRole}
                      placeholder="Select role"
                      searchPlaceholder="Search roles..."
                      labelKey="id"
                      displayKey="name"
                      onSearch={() => {}}
                    />
                  </div>

                  <div>
                    <label className="block text-[15px] font-medium text-gray-700 mb-2">
                      Language
                    </label>
                    <select
                      value={formData.language}
                      onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    >
                      <option value="English">English</option>
                      <option value="Dutch">Dutch</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  <Globe size={20} className="text-gray-500" />
                  Preferences
                </h2>
              </div>
              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Bell size={20} className="text-gray-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Portal Notifications</p>
                        <p className="text-xs text-gray-500">Receive notifications in portal</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.portalNotifications}
                        onChange={(e) => setFormData({ ...formData, portalNotifications: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Shield size={20} className="text-gray-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Allowed IPs</p>
                        <p className="text-xs text-gray-500">Restrict login to specific IPs</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.allowedIPs}
                        onChange={(e) => setFormData({ ...formData, allowedIPs: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-4">
              <Link
                href="/user-management"
                className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
              >
                <Save size={16} />
                {saving ? "Saving..." : "Update"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default withAuth(EditUserPage);
