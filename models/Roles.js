// routes/roleRoutes.js
import express from "express";
import {
  createRole,
  getRoles,
  getRoleById,
  updateRole,
  deleteRole,
} from "../controllers/rolesController.js";
import { protect, authorizeAccess } from "../middlewares/authMiddleware.js";

const router = express.Router();
const MODULE = "Settings";

/**
 * @swagger
 * /api/role:
 *   post:
 *     tags:
 *       - Roles
 *     summary: Create a new role
 *     description: |
 *       Creates a new role with specified permissions.
 *       
 *       **Required Permissions:** `manage_user` under `Settings` module
 *       
 *       **Role Types:**
 *       - Regular roles: Custom permissions can be assigned
 *       - Super Admin: Automatically created with `isSuperAdmin: true` when roleTitle is "superadmin"
 *       
 *       **Permission Structure:**
 *       ```json
 *       {
 *         "module": "Settings",
 *         "permissions": ["manage_user", "view_reports"]
 *       }
 *       ```
 *     operationId: createRole
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - roleTitle
 *             properties:
 *               roleTitle:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 50
 *                 example: "Inventory Manager"
 *                 description: "Unique role title"
 *               permissions:
 *                 type: array
 *                 description: "Array of permission objects"
 *                 items:
 *                   type: object
 *                   properties:
 *                     module:
 *                       type: string
 *                       example: "Stock Management"
 *                     permissions:
 *                       type: array
 *                       items:
 *                         type: string
 *                         example: "view_stock"
 *                 example: [
 *                   { module: "Settings", permissions: ["manage_user"] },
 *                   { module: "Stock Management", permissions: ["view_stock", "manage_stock"] }
 *                 ]
 *           examples:
 *             valid_role:
 *               summary: Create Inventory Manager role
 *               value:
 *                 roleTitle: "Inventory Manager"
 *                 permissions: [
 *                   { module: "Stock Management", permissions: ["view_stock", "manage_stock", "transfer_stock"] },
 *                   { module: "Reports", permissions: ["view_reports", "export_reports"] }
 *                 ]
 *             super_admin:
 *               summary: Create Super Admin role
 *               value:
 *                 roleTitle: "superadmin"
 *                 permissions: []
 *             minimal_role:
 *               summary: Minimal role (no permissions)
 *               value:
 *                 roleTitle: "Viewer"
 *                 permissions: []
 *     responses:
 *       201:
 *         description: Role created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Role created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     roleTitle:
 *                       type: string
 *                     permissions:
 *                       type: array
 *                     isSuperAdmin:
 *                       type: boolean
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *             example:
 *               success: true
 *               message: "Role created successfully"
 *               data:
 *                 _id: "507f1f77bcf86cd799439001"
 *                 roleTitle: "inventory manager"
 *                 permissions: [
 *                   { module: "Stock Management", permissions: ["view_stock", "manage_stock", "transfer_stock"] },
 *                   { module: "Reports", permissions: ["view_reports", "export_reports"] }
 *                 ]
 *                 isSuperAdmin: false
 *                 createdAt: "2024-01-30T10:30:00.000Z"
 *       400:
 *         description: Bad request - Missing role title or validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: string
 *             examples:
 *               missing_title:
 *                 value:
 *                   success: false
 *                   message: "Role title is required"
 *               validation_error:
 *                 value:
 *                   success: false
 *                   message: "Validation error"
 *                   errors: ["Role title cannot exceed 50 characters"]
 *       401:
 *         description: Unauthorized - No token or invalid token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             examples:
 *               no_token:
 *                 value:
 *                   success: false
 *                   message: "Not authorized, no token"
 *               invalid_token:
 *                 value:
 *                   success: false
 *                   message: "Not authorized, token failed"
 *       403:
 *         description: Forbidden - Insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             example:
 *               success: false
 *               message: "You don't have permission to access this resource"
 *       409:
 *         description: Conflict - Role title already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             examples:
 *               duplicate_title:
 *                 value:
 *                   success: false
 *                   message: "Role title already exists"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 */
router.post("/", protect, authorizeAccess(MODULE, "manage_user"), createRole);

/**
 * @swagger
 * /api/role:
 *   get:
 *     tags:
 *       - Roles
 *     summary: Get all roles
 *     description: |
 *       Returns a list of all roles in the system.
 *       
 *       **Access:** All authenticated users can view roles
 *       
 *       **Includes:**
 *       - Regular roles with custom permissions
 *       - Super Admin role (if exists)
 *       - Sorted by creation date (newest first)
 *     operationId: getRoles
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Roles retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 5
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       roleTitle:
 *                         type: string
 *                       permissions:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             module:
 *                               type: string
 *                             permissions:
 *                               type: array
 *                               items:
 *                                 type: string
 *                       isSuperAdmin:
 *                         type: boolean
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *             example:
 *               success: true
 *               count: 3
 *               data:
 *                 - _id: "507f1f77bcf86cd799439001"
 *                   roleTitle: "superadmin"
 *                   permissions: []
 *                   isSuperAdmin: true
 *                   createdAt: "2024-01-01T00:00:00.000Z"
 *                   updatedAt: "2024-01-01T00:00:00.000Z"
 *                 - _id: "507f1f77bcf86cd799439002"
 *                   roleTitle: "admin"
 *                   permissions: [
 *                     { module: "Settings", permissions: ["manage_user"] },
 *                     { module: "Stock Management", permissions: ["view_stock", "manage_stock"] }
 *                   ]
 *                   isSuperAdmin: false
 *                   createdAt: "2024-01-02T00:00:00.000Z"
 *                   updatedAt: "2024-01-02T00:00:00.000Z"
 *                 - _id: "507f1f77bcf86cd799439003"
 *                   roleTitle: "viewer"
 *                   permissions: [
 *                     { module: "Reports", permissions: ["view_reports"] }
 *                   ]
 *                   isSuperAdmin: false
 *                   createdAt: "2024-01-03T00:00:00.000Z"
 *                   updatedAt: "2024-01-03T00:00:00.000Z"
 *       401:
 *         description: Unauthorized - No token or invalid token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 */
router.get("/", protect, getRoles);

/**
 * @swagger
 * /api/role/{id}:
 *   get:
 *     tags:
 *       - Roles
 *     summary: Get role by ID
 *     description: Returns detailed information about a specific role.
 *     operationId: getRoleById
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Role ID
 *         example: "507f1f77bcf86cd799439002"
 *     responses:
 *       200:
 *         description: Role retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     roleTitle:
 *                       type: string
 *                     permissions:
 *                       type: array
 *                     isSuperAdmin:
 *                       type: boolean
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *             example:
 *               success: true
 *               data:
 *                 _id: "507f1f77bcf86cd799439002"
 *                 roleTitle: "admin"
 *                 permissions: [
 *                   { module: "Settings", permissions: ["manage_user"] },
 *                   { module: "Stock Management", permissions: ["view_stock", "manage_stock"] }
 *                 ]
 *                 isSuperAdmin: false
 *                 createdAt: "2024-01-02T00:00:00.000Z"
 *                 updatedAt: "2024-01-02T00:00:00.000Z"
 *       400:
 *         description: Bad request - Invalid role ID format
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             example:
 *               success: false
 *               message: "Invalid role ID format"
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *       404:
 *         description: Role not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             example:
 *               success: false
 *               message: "Role not found"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 */
router.get("/:id", protect, getRoleById);

/**
 * @swagger
 * /api/role/{id}:
 *   put:
 *     tags:
 *       - Roles
 *     summary: Update role
 *     description: |
 *       Updates an existing role's title and permissions.
 *       
 *       **Required Permissions:** `manage_user` under `Settings` module
 *       
 *       **Important Notes:**
 *       - Super Admin role cannot be modified
 *       - Role title must be unique (excluding current role)
 *       - Permissions structure can be completely replaced
 *       - Users assigned to this role will inherit updated permissions
 *     operationId: updateRole
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Role ID to update
 *         example: "507f1f77bcf86cd799439002"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               roleTitle:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 50
 *                 example: "Senior Inventory Manager"
 *                 description: "Updated role title"
 *               permissions:
 *                 type: array
 *                 description: "Updated permissions array"
 *                 items:
 *                   type: object
 *                   properties:
 *                     module:
 *                       type: string
 *                     permissions:
 *                       type: array
 *                       items:
 *                         type: string
 *                 example: [
 *                   { module: "Settings", permissions: ["manage_user", "view_settings"] },
 *                   { module: "Stock Management", permissions: ["view_stock", "manage_stock", "transfer_stock", "audit_stock"] }
 *                 ]
 *           examples:
 *             update_title_only:
 *               summary: Update only role title
 *               value:
 *                 roleTitle: "Senior Inventory Manager"
 *             update_permissions_only:
 *               summary: Update only permissions
 *               value:
 *                 permissions: [
 *                   { module: "Stock Management", permissions: ["view_stock", "manage_stock", "audit_stock"] }
 *                 ]
 *             full_update:
 *               summary: Update both title and permissions
 *               value:
 *                 roleTitle: "Senior Inventory Manager"
 *                 permissions: [
 *                   { module: "Settings", permissions: ["manage_user"] },
 *                   { module: "Stock Management", permissions: ["view_stock", "manage_stock", "transfer_stock"] },
 *                   { module: "Reports", permissions: ["view_reports", "export_reports", "schedule_reports"] }
 *                 ]
 *     responses:
 *       200:
 *         description: Role updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Role updated successfully"
 *                 data:
 *                   type: object
 *             example:
 *               success: true
 *               message: "Role updated successfully"
 *               data:
 *                 _id: "507f1f77bcf86cd799439002"
 *                 roleTitle: "senior inventory manager"
 *                 permissions: [
 *                   { module: "Settings", permissions: ["manage_user"] },
 *                   { module: "Stock Management", permissions: ["view_stock", "manage_stock", "transfer_stock"] }
 *                 ]
 *                 isSuperAdmin: false
 *                 updatedAt: "2024-01-30T15:30:00.000Z"
 *       400:
 *         description: Bad request - Validation error or invalid ID format
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: string
 *             examples:
 *               invalid_id:
 *                 value:
 *                   success: false
 *                   message: "Invalid role ID format"
 *               validation_error:
 *                 value:
 *                   success: false
 *                   message: "Validation error"
 *                   errors: ["Role title cannot exceed 50 characters"]
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *       403:
 *         description: Forbidden - Insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *       404:
 *         description: Role not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             example:
 *               success: false
 *               message: "Role not found"
 *       409:
 *         description: Conflict - Role title already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             example:
 *               success: false
 *               message: "Role title already exists"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 */
router.put("/:id", protect, authorizeAccess(MODULE, "manage_user"), updateRole);

/**
 * @swagger
 * /api/role/{id}:
 *   delete:
 *     tags:
 *       - Roles
 *     summary: Delete role
 *     description: |
 *       Permanently deletes a role from the system.
 *       
 *       **Required Permissions:** `manage_user` under `Settings` module
 *       
 *       **Restrictions:**
 *       - Cannot delete roles that have users assigned
 *       - Super Admin role cannot be deleted
 *       - Users with this role must be reassigned before deletion
 *       
 *       **Warning:** This action is irreversible
 *     operationId: deleteRole
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Role ID to delete
 *         example: "507f1f77bcf86cd799439003"
 *     responses:
 *       200:
 *         description: Role deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Role deleted successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     roleTitle:
 *                       type: string
 *             example:
 *               success: true
 *               message: "Role deleted successfully"
 *               data:
 *                 _id: "507f1f77bcf86cd799439003"
 *                 roleTitle: "viewer"
 *       400:
 *         description: Bad request - Cannot delete role with assigned users
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             examples:
 *               has_users:
 *                 value:
 *                   success: false
 *                   message: "Cannot delete role. 5 user(s) are assigned this role."
 *               invalid_id:
 *                 value:
 *                   success: false
 *                   message: "Invalid role ID format"
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *       403:
 *         description: Forbidden - Insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *       404:
 *         description: Role not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *             example:
 *               success: false
 *               message: "Role not found"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 */
router.delete("/:id", protect, authorizeAccess(MODULE, "manage_user"), deleteRole);

export default router;