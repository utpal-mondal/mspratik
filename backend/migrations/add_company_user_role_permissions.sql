-- Add CRUD permissions for company details, user management, and roles.
-- Safe to run more than once.

INSERT IGNORE INTO `permissions` (`name`, `guard_name`, `created_at`, `updated_at`)
VALUES
  ('company-details.view', 'web', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
  ('company-details.create', 'web', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
  ('company-details.edit', 'web', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
  ('company-details.delete', 'web', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
  ('user-management.view', 'web', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
  ('user-management.create', 'web', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
  ('user-management.edit', 'web', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
  ('user-management.delete', 'web', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
  ('roles.view', 'web', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
  ('roles.create', 'web', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
  ('roles.edit', 'web', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
  ('roles.delete', 'web', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3));

INSERT IGNORE INTO `role_has_permissions` (`permission_id`, `role_id`)
SELECT p.`id`, r.`id`
FROM `permissions` p
JOIN `roles` r
JOIN `company` c ON c.`role_name` = r.`name`
WHERE c.`role_name` <> ''
  AND p.`name` IN (
    'company-details.view', 'company-details.create', 'company-details.edit', 'company-details.delete',
    'user-management.view', 'user-management.create', 'user-management.edit', 'user-management.delete',
    'roles.view', 'roles.create', 'roles.edit', 'roles.delete'
  );
