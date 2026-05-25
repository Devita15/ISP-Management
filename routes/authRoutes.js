// routes/authRoutes.js - COMPLETE WITH CORRECT SWAGGER ANNOTATIONS
import express from "express";
import upload from '../middlewares/upload.js';
import {
  login,
  register,
  getMe,
  updatePassword,
  getAllUsers,
  logout,
  getUserById,
  updateUser,
  getLoginHistory,
  deleteUser,
  selectCenter,
  switchCenter,
  refreshToken,
} from "../controllers/authController.js";
import { authorizeAccess, protect } from "../middlewares/authMiddleware.js";
import { verifyCenterSelectToken } from "../middlewares/centerSelectionMiddleware.js";
import { bulkUploadUsersEnhanced, downloadSampleCSV } from "../controllers/bulkUsersController.js";

const router = express.Router();
const MODULE = "Settings";

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Authenticate user and get access tokens
 *     description: |
 *       Authenticates a user with username and password.
 *       
 *       **Features:**
 *       - Returns JWT access token (12h expiry) and refresh token (7d expiry)
 *       - If user has single center → auto-selects and returns final token
 *       - If user has multiple centers → requires center selection
 *       - Account lockout after 5 failed attempts (2 hours)
 *       - Records login history with IP and browser info
 *     operationId: loginUser
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 pattern: '^[a-zA-Z0-9]+([._]?[a-zA-Z0-9]+)*$'
 *                 minLength: 3
 *                 maxLength: 30
 *                 example: "john.doe"
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 6
 *                 example: "SecurePass123"
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 token:
 *                   type: string
 *                 refreshToken:
 *                   type: string
 *                 requiresCenterSelection:
 *                   type: boolean
 *                 data:
 *                   type: object
 *       400:
 *         description: Missing credentials
 *       401:
 *         description: Authentication failed
 *       500:
 *         description: Internal server error
 */
router.post("/login", login);

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags:
 *       - Authentication
 *       - Users
 *     summary: Register a new user (Admin only)
 *     description: Creates a new user account in the system.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fullName
 *               - username
 *               - email
 *               - password
 *               - confirmPassword
 *               - centers
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: "John Doe"
 *               username:
 *                 type: string
 *                 pattern: '^[a-zA-Z0-9]+([._]?[a-zA-Z0-9]+)*$'
 *                 example: "john.doe"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "john.doe@enterprise.com"
 *               mobile:
 *                 type: string
 *                 pattern: '^[0-9]{10}$'
 *                 example: "9876543210"
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 6
 *               confirmPassword:
 *                 type: string
 *                 format: password
 *               role:
 *                 type: string
 *               centers:
 *                 type: array
 *                 items:
 *                   type: string
 *               status:
 *                 type: string
 *                 enum: ["Enable", "Disable"]
 *                 default: "Enable"
 *     responses:
 *       200:
 *         description: Registration successful
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Role or Center not found
 *       409:
 *         description: Duplicate entry
 *       500:
 *         description: Internal server error
 */
router.post("/register", register);

/**
 * @swagger
 * /api/auth/select-center:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Select center for multi-center users
 *     description: Required endpoint for users who have access to multiple centers.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - centerId
 *             properties:
 *               centerId:
 *                 type: string
 *                 example: "507f1f77bcf86cd799439021"
 *     responses:
 *       200:
 *         description: Center selected successfully
 *       400:
 *         description: Missing center ID
 *       401:
 *         description: Invalid token
 *       403:
 *         description: No access to center
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.post('/select-center', verifyCenterSelectToken, selectCenter);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     tags:
 *       - Authentication
 *       - Users
 *     summary: Get current user profile
 *     description: Returns the authenticated user's complete profile.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/me", protect, getMe);

/**
 * @swagger
 * /api/auth/:
 *   get:
 *     tags:
 *       - Users
 *     summary: Get all users (paginated with filters)
 *     description: Returns a paginated list of users with advanced filtering.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *           maximum: 100
 *         description: Records per page
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, updatedAt, fullName, username, email, lastLogin]
 *           default: createdAt
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for name, username, email, mobile
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Enable, Disable, all]
 *           default: all
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *         description: Filter by role ID
 *       - in: query
 *         name: center
 *         schema:
 *           type: string
 *         description: Filter by center ID
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *       400:
 *         description: Invalid query parameters
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Internal server error
 */
router.get("/", protect, getAllUsers);

/**
 * @swagger
 * /api/auth/login-history:
 *   get:
 *     tags:
 *       - Authentication
 *     summary: Get user login history
 *     description: Returns paginated login history records.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 50
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Filter by specific user ID
 *     responses:
 *       200:
 *         description: Login history retrieved
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Internal server error
 */
router.get("/login-history", protect, getLoginHistory);

/**
 * @swagger
 * /api/auth/refresh-token:
 *   get:
 *     tags:
 *       - Authentication
 *     summary: Refresh access token
 *     description: Get a new access token using a valid refresh token.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tokens refreshed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 token:
 *                   type: string
 *                 refreshToken:
 *                   type: string
 *       401:
 *         description: Invalid or missing refresh token
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.get("/refresh-token", refreshToken);

/**
 * @swagger
 * /api/auth/update-password:
 *   put:
 *     tags:
 *       - Authentication
 *       - Users
 *     summary: Update current user's password
 *     description: Allows authenticated users to change their password.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentPassword
 *               - newPassword
 *               - confirmNewPassword
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 format: password
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 minLength: 6
 *               confirmNewPassword:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Password updated successfully
 *       400:
 *         description: Passwords don't match
 *       401:
 *         description: Current password incorrect
 *       403:
 *         description: Insufficient permissions
 *       500:
 *         description: Internal server error
 */
router.put(
  "/update-password",
  protect,
  authorizeAccess(MODULE, "manage_user"),
  updatePassword
);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Logout current user
 *     description: Logs out the currently authenticated user.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out successfully
 *       401:
 *         description: Unauthorized
 */
router.post("/logout", protect, logout);

/**
 * @swagger
 * /api/auth/user/{id}:
 *   get:
 *     tags:
 *       - Users
 *     summary: Get user by ID
 *     description: Returns detailed information about a specific user.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: User retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/user/:id",
  protect,
  getUserById
);

/**
 * @swagger
 * /api/auth/user/{id}:
 *   put:
 *     tags:
 *       - Users
 *     summary: Update user information
 *     description: Updates user details for a specific user.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *               mobile:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: ["Enable", "Disable"]
 *               role:
 *                 type: string
 *               centers:
 *                 type: array
 *                 items:
 *                   type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: User updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: User not found
 *       409:
 *         description: Duplicate username/email
 *       500:
 *         description: Internal server error
 */
router.put(
  "/user/:id",
  protect,
  authorizeAccess(MODULE, "manage_user"),
  updateUser
);

/**
 * @swagger
 * /api/auth/switch-center:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Switch active center
 *     description: Allows users with multiple centers to switch active center.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - centerId
 *             properties:
 *               centerId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Center switched successfully
 *       400:
 *         description: Missing center ID
 *       403:
 *         description: No access to center
 *       500:
 *         description: Internal server error
 */
router.post('/switch-center', protect, switchCenter);

/**
 * @swagger
 * /api/auth/user/{id}:
 *   delete:
 *     tags:
 *       - Users
 *     summary: Delete user
 *     description: Permanently deletes a user from the system.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       400:
 *         description: Cannot delete own account
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.delete(
  "/user/:id",
  protect,
  authorizeAccess(MODULE, "manage_user"),
  deleteUser
);

/**
 * @swagger
 * /api/auth/users/bulk-upload:
 *   post:
 *     tags:
 *       - Bulk Operations
 *       - Users
 *     summary: Bulk upload users from CSV file
 *     description: Upload multiple users at once using a CSV file.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Bulk upload completed
 *       400:
 *         description: No file uploaded
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Internal server error
 */
router.post('/users/bulk-upload', upload.single('file'), bulkUploadUsersEnhanced);

/**
 * @swagger
 * /api/auth/users/sample-csv:
 *   get:
 *     tags:
 *       - Bulk Operations
 *       - Users
 *     summary: Download sample CSV template
 *     description: Downloads a sample CSV file for bulk user uploads.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: CSV file downloaded
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Internal server error
 */
router.get('/users/sample-csv', downloadSampleCSV);

export default router;