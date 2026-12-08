package permissions

type Resource struct {
	Key     string
	Label   string
	Actions []string
}

var Resources = []Resource{
	{Key: "company-details", Label: "Company Details", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "user-management", Label: "User Management", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "roles", Label: "Roles", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "firm", Label: "Firm", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "branch", Label: "Branch", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "loading-point", Label: "Loading Points", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "unloading-point", Label: "Unloading Points", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "vehicle", Label: "Vehicles", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "gps", Label: "GPS", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "driver", Label: "Drivers", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "broker", Label: "Brokers", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "broker-rate-chart", Label: "Broker Rate Chart", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "consignor", Label: "Consignors", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "vessel", Label: "Vessels", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "product", Label: "Products", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "pump", Label: "Pumps", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "client", Label: "Clients", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "client-rate-chart", Label: "Client Rate Chart", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "cargo", Label: "Cargos", Actions: []string{"view", "create", "edit"}},
	{Key: "route", Label: "Routes", Actions: []string{"view", "create", "edit", "delete"}},
	{Key: "folio", Label: "Cash Adv. Folio", Actions: []string{"view", "create", "edit", "delete"}},
}

func Name(resource, action string) string {
	return resource + "." + action
}
