// Route permission mapping based on API permissions
export const routePermissions: Record<string, string[]> = {
  // Dashboard
  '/dashboard': [], // No specific permission required
  '/dashboard2': [],

  // Settings (only available to company admins)
  '/settings': ['is_cadmin'],

  // Company, user, and role management
  '/company-details': ['company-details.view'],
  '/company-details/create': ['company-details.create'],
  '/company-details/update': ['company-details.edit'],
  '/user-management': ['user-management.view'],
  '/user-management/create': ['user-management.create'],
  '/user-management/edit/[id]': ['user-management.edit'],
  '/roles': ['roles.view'],

  // Transport master views
  '/firm': ['firm.view'],
  '/branches': ['branch.view'],
  '/loading-points': ['loading-point.view'],
  '/unloading-points': ['unloading-point.view'],
  '/vehicles': ['vehicle.view'],
  '/drivers': ['driver.view'],
  '/broker': ['broker.view'],
  '/broker-rate-chart': ['broker-rate-chart.view'],
  '/gps': ['gps.view'],
  '/consignor': ['consignor.view'],
  '/vessal': ['vessel.view'],
  '/product': ['product.view'],
  '/pump': ['pump.view'],
  '/client': ['client.view'],
  '/client-rate-chart': ['client-rate-chart.view'],
  '/cargo': ['cargo.view'],
  '/route': ['route.view'],
  '/cash-adv-folio': ['folio.view'],

  // Dedicated create/edit pages
  '/firm/create': ['firm.create'],
  '/firm/update': ['firm.edit'],
  '/branches/create': ['branch.create'],
  '/branches/update': ['branch.edit'],
  '/broker/create': ['broker.create'],
  '/broker/update': ['broker.edit'],
  '/client/create': ['client.create'],
  '/client/update': ['client.edit'],
  '/vehicles/create': ['vehicle.create'],
  '/vehicles/update': ['vehicle.edit'],
  '/drivers/create': ['driver.create'],
  '/drivers/update': ['driver.edit'],
  '/pump/create': ['pump.create'],
  '/pump/update': ['pump.edit'],
  '/route/create': ['route.create'],
  '/route/update': ['route.edit'],
};

// Helper function to get required permissions for a route
export const getRequiredPermissions = (pathname: string): string[] => {
  // Check for exact match first
  if (routePermissions[pathname]) {
    return routePermissions[pathname];
  }

  // Check for prefix matches (e.g., /orders/[id] should match /orders)
  for (const [route, permissions] of Object.entries(routePermissions)) {
    if (pathname.startsWith(route + '/') || pathname === route) {
      return permissions;
    }
  }

  // Default: no permissions required
  return [];
};
