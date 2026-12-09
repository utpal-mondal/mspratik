import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import usePermission from "../hook/usePermission";
import Link from "next/link";
import {
  LayoutDashboard,
  Settings,
  ChevronDown,
  Building,
  Shield,
  User,
  CarFront,
  Ship,
  Package,
  Sprout,
  MapPin,
  Warehouse,
  BookText,
  BriefcaseBusiness,
  Satellite,
  GitBranch,
  Map,
  Fuel,
  Users,
  Boxes,
  Route,
  LineChart,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  isCollapsed: boolean;
}

interface MenuItem {
  name: string;
  icon: React.ReactNode;
  path: string;
  permission?: string;
  submenu?: {
    name: string;
    path: string;
    adminOnly?: boolean;
    permission?: string;
    icon?: React.ReactNode;
  }[];
  adminOnly?: boolean;
}

const Sidebar = ({ isOpen, isCollapsed }: SidebarProps) => {
  const router = useRouter();
  const { user } = useAuth();
  const { canAccess, isCadmin } = usePermission();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleSubmenu = (itemName: string, e: React.MouseEvent) => {
    if (!isCollapsed) {
      e.preventDefault(); // Prevent navigation when toggling submenu

      setExpandedItems((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(itemName)) {
          newSet.delete(itemName); // Close this submenu
        } else {
          // Clear all other expanded items and only open this one
          newSet.clear();
          newSet.add(itemName); // Open this submenu
        }
        return newSet;
      });
    }
  };

  const handleMainOptionClick = (item: any, e: React.MouseEvent) => {
    // If this item has no submenu, close all expanded submenus
    if (!item.submenu) {
      setExpandedItems(new Set());
    }
  };

  const menuItems = useMemo<MenuItem[]>(
    () => [
      {
        name: "Dashboard",
        icon: <LayoutDashboard size={20} />,
        path: "/dashboard",
      },
      {
        name: "Company Details",
        icon: <Building size={20} />,
        path: "/company-details",
        permission: "company-details.view",
      },
      {
        name: "User Management",
        icon: <User size={20} />,
        path: "/user-management",
        permission: "user-management.view",
      },
      {
        name: "Roles",
        icon: <Shield size={20} />,
        path: "/roles",
        permission: "roles.view",
      },
      {
        name: "Management",
        icon: <BriefcaseBusiness size={20} />,
        path: "/vehicles",
        submenu: [
          { name: "Firm", path: "/firm", permission: "firm.view", icon: <Building size={16} /> },
          { name: "Branch", path: "/branches", permission: "branch.view", icon: <GitBranch size={16} /> },
          { name: "Loading Points", path: "/loading-points", permission: "loading-point.view", icon: <MapPin size={16} /> },
          { name: "Unloading Points", path: "/unloading-points", permission: "unloading-point.view", icon: <Map size={16} /> },
          { name: "Vehicles", path: "/vehicles", permission: "vehicle.view", icon: <CarFront size={16} /> },
          { name: "GPS", path: "/gps", permission: "gps.view", icon: <Satellite size={16} /> },
          { name: "Drivers", path: "/drivers", permission: "driver.view", icon: <User size={16} /> },
          { name: "Brokers", path: "/broker", permission: "broker.view", icon: <BriefcaseBusiness size={16} /> },
          { name: "Consignors", path: "/consignor", permission: "consignor.view", icon: <Package size={16} /> },
          { name: "Vessals", path: "/vessal", permission: "vessel.view", icon: <Ship size={16} /> },
          { name: "Products", path: "/product", permission: "product.view", icon: <Sprout size={16} /> },
          { name: "Pumps", path: "/pump", permission: "pump.view", icon: <Fuel size={16} /> },
          { name: "Clients", path: "/client", permission: "client.view", icon: <Users size={16} /> },
          { name: "Cargos", path: "/cargo", permission: "cargo.view", icon: <Boxes size={16} /> },
          { name: "Routes", path: "/route", permission: "route.view", icon: <Route size={16} /> },
        ],
      },
      {
        name: "Cash Adv. Folio",
        icon: <BookText  size={20} />,
        path: "/cash-adv-folio",
        permission: "folio.view",
        
      },
      {
        name: "Broker Rate Chart",
        icon: <LineChart size={20} />,
        path: "/broker-rate-chart",
        permission: "broker-rate-chart.view",
      },
      {
        name: "Client Rate Chart",
        icon: <LineChart size={20} />,
        path: "/client-rate-chart",
        permission: "client-rate-chart.view",
      },
    ],
    [],
  );

  useEffect(() => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      let changed = false;
      menuItems.forEach((item) => {
        if (item.submenu) {
          const hasActiveSub = item.submenu.some(
            (sub) =>
              router.pathname === sub.path ||
              router.pathname.startsWith(sub.path + "/"),
          );
          const isParentActive =
            router.pathname === item.path ||
            router.pathname.startsWith(item.path + "/");
          if (hasActiveSub || isParentActive) {
            if (!newSet.has(item.name)) {
              newSet.add(item.name);
              changed = true;
            }
          }
        }
      });
      return changed ? newSet : prev;
    });
  }, [router.pathname, menuItems]);

  const isCompanyAdmin = isCadmin();
  const visibleMenuItems = menuItems
    .filter(
      (item) =>
        (!item.adminOnly || isCompanyAdmin) &&
        (!item.permission || canAccess(item.permission)),
    )
    .map((item) =>
      item.submenu
        ? {
            ...item,
            submenu: item.submenu.filter(
              (subItem) =>
                (!subItem.adminOnly || isCompanyAdmin) &&
                (!subItem.permission || canAccess(subItem.permission)),
            ),
          }
        : item,
    )
    .filter((item) => !item.submenu || item.submenu.length > 0);

  if (!user) {
    return null;
  }

  return (
    <>
      {/* Backdrop overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden print:hidden"
          onClick={() => {
            // This will be handled by parent component
            const event = new CustomEvent("closeSidebar");
            window.dispatchEvent(event);
          }}
        />
      )}

      <div
        className={`fixed top-0 left-0 z-50 h-screen bg-white border-r border-cream-300 flex flex-col transition-all duration-300 print:hidden ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 ${isCollapsed ? "w-20" : "w-64"}`}
      >
        <div
          className={`p-[12px] border-b border-cream-200 bg-gradient-to-br from-cream-50 to-white transition-all duration-300 ${isCollapsed ? "px-4" : "px-6"}`}
        >
          <div
            className={`flex items-center ${isCollapsed ? "justify-center" : "justify-between"}`}
          >
            {isCollapsed ? (
              <picture>
                <source
                  media="(max-width: 1024px)"
                  srcSet="/images/pratik-transport-logo-mini.svg"
                />
                <img
                  src="/images/pratik-transport-logo-mini.png"
                  alt="Pratik Transport Logo"
                  className="animate-fade-in transition-all duration-300 h-8 w-8 object-contain"
                />
              </picture>
            ) : (
              <picture>
                <source
                  media="(max-width: 640px)"
                  srcSet="/images/pratik-transport-logo-mini.svg"
                />
                <source
                  media="(max-width: 1024px)"
                  srcSet="/images/pratik-transport-logo.png"
                />
                <img
                  src="/images/pratik-transport-logo.svg"
                  alt="Pratik Transport Logo"
                  className="animate-fade-in transition-all duration-300 h-10 w-auto"
                />
              </picture>
            )}
          </div>
          {/* {!isCollapsed && user?.company_name && (
            <p className="mt-2 text-xs font-semibold text-gray-700 truncate">
              {user.company_name}
            </p>
          )} */}
        </div>

        <nav
          className="flex-1 flex flex-col py-2 overflow-y-auto overflow-x-hidden sidebar-scroll"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          <div className="px-3 space-y-0.5">
            {visibleMenuItems.map((item, index) => {
              const isActive = item.submenu
                ? item.submenu.some(
                    (sub) =>
                      router.pathname === sub.path ||
                      router.pathname.startsWith(sub.path + "/"),
                  )
                : router.pathname === item.path ||
                  router.pathname.startsWith(item.path + "/");

              const isExpanded = expandedItems.has(item.name);

              return (
                <div key={item.name}>
                  <Link
                    href={item.path}
                    className={`group flex items-center no-underline ${isCollapsed ? "justify-center px-2" : "gap-3 px-4"} py-[10px] rounded-xl transition-all duration-300 animate-slide-in relative ${
                      isActive
                        ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg transform scale-105"
                        : "hover:bg-cream-50 hover:translate-x-1"
                    }`}
                    style={{ animationDelay: `${index * 50}ms` }}
                    title={isCollapsed ? item.name : ""}
                    onClick={(e) => {
                      if (item.submenu) {
                        toggleSubmenu(item.name, e);
                      } else {
                        handleMainOptionClick(item, e);
                      }
                    }}
                  >
                    <div
                      className={`transition-all duration-300 ${
                        isActive
                          ? "text-white scale-110"
                          : "text-gray-500 group-hover:text-gray-700 group-hover:scale-105"
                      }`}
                    >
                      {item.icon}
                    </div>
                    {!isCollapsed && (
                      <>
                        <span
                          className={`text-[15px] font-sm transition-colors ${
                            isActive
                              ? "text-white"
                              : "text-gray-600 group-hover:text-gray-800"
                          }`}
                        >
                          {item.name}
                        </span>
                        {item.submenu && (
                          <ChevronDown
                            size={16}
                            className={`ml-auto transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            } ${
                              isActive
                                ? "text-white"
                                : "text-gray-400 group-hover:text-gray-600"
                            }`}
                          />
                        )}
                        {isActive && !item.submenu && (
                          <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
                        )}
                      </>
                    )}
                  </Link>

                  {/* Render submenu if not collapsed and has submenu (show on expanded or when active) */}
                  {!isCollapsed && item.submenu && isExpanded && (
                    <div className="ml-4 mt-1 space-y-0.5 animate-fade-in">
                      {item.submenu.map((subItem, subIndex) => {
                        const isSubActive =
                          router.pathname === subItem.path ||
                          router.pathname.startsWith(subItem.path + "/");
                        return (
                          <Link
                            key={subItem.name}
                            href={subItem.path}
                            className={`group flex items-center no-underline gap-3 px-4 py-[6px] rounded-lg transition-all duration-200 ${
                              isSubActive
                                ? "bg-blue-50 text-blue-700 font-medium"
                                : "text-gray-600 hover:bg-cream-500 hover:text-gray-800"
                            }`}
                            style={{
                              animationDelay: `${index * 50 + subIndex * 25}ms`,
                            }}
                          >
                            {subItem.icon && (
                              <span className="shrink-0">{subItem.icon}</span>
                            )}
                            <span className="text-[15px]">{subItem.name}</span>
                            {isSubActive && (
                              <div className="ml-auto w-1 h-1 rounded-full bg-blue-600"></div>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {isCadmin() && (
            <div className="mt-auto px-3 border-t border-cream-200">
              <Link
                href="/settings"
                className={`group flex items-center no-underline ${isCollapsed ? "justify-center px-2" : "gap-3 px-4"} py-3 rounded-xl transition-all duration-300 hover:translate-x-1 relative ${
                  router.pathname.startsWith("/settings")
                    ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg transform scale-105"
                    : "hover:bg-cream-50"
                }`}
                title={isCollapsed ? "Settings" : ""}
              >
                <Settings
                  size={20}
                  className={`transition-colors ${
                    router.pathname.startsWith("/settings")
                      ? "text-white scale-110"
                      : "text-gray-500 group-hover:text-gray-700 group-hover:scale-105"
                  }`}
                />
                {!isCollapsed && (
                  <>
                    <span
                      className={`text-[15px] font-medium transition-colors ${
                        router.pathname.startsWith("/settings")
                          ? "text-white"
                          : "text-gray-600 group-hover:text-gray-800"
                      }`}
                    >
                      Settings
                    </span>
                    {router.pathname.startsWith("/settings") && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
                    )}
                  </>
                )}
              </Link>
            </div>
          )}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;
