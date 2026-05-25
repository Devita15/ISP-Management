// controllers/stockClosingReportController.js
import mongoose from "mongoose";
import StockClosing from "../models/ReportSubmission.js";
import Center from "../models/Center.js";

/**
 * Get monthly stock closing report submission status
 * Checks if centers have submitted reports by the 1st of next month
 * 
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * 
 * Query params:
 * - year: (optional) Year to check, defaults to previous month's year
 * - month: (optional) Month to check (1-12), defaults to previous month
 * - centerType: (optional) Filter by "Center" or "Outlet"
 * - resellerId: (optional) Filter by specific reseller
 */
export const getMonthlyStockClosingStatus = async (req, res) => {
  try {
    const { year, month, centerType, resellerId } = req.query;
    
    // Determine which month to check (default to previous month)
    let targetDate = new Date();
    let targetYear, targetMonth;
    
    if (year && month) {
      targetYear = parseInt(year);
      targetMonth = parseInt(month) - 1;
      targetDate = new Date(targetYear, targetMonth, 1);
    } else {
      // Check previous month by default
      targetDate.setMonth(targetDate.getMonth() - 1);
      targetYear = targetDate.getFullYear();
      targetMonth = targetDate.getMonth();
    }
    
    // Calculate month boundaries
    const monthStart = new Date(targetYear, targetMonth, 1);
    monthStart.setHours(0, 0, 0, 0);
    
    const monthEnd = new Date(targetYear, targetMonth + 1, 0);
    monthEnd.setHours(23, 59, 59, 999);
    
    const lastDayOfMonth = new Date(targetYear, targetMonth + 1, 0);
    const today = new Date();
    
    // Check if deadline has passed (1st of next month)
    const firstDayOfNextMonth = new Date(targetYear, targetMonth + 1, 1);
    const isDeadlinePassed = today >= firstDayOfNextMonth;
    
    // Build center filter
    let centerFilter = {};
    if (centerType) centerFilter.centerType = centerType;
    if (resellerId && mongoose.Types.ObjectId.isValid(resellerId)) {
      centerFilter.reseller = resellerId;
    }
    
    // Get all centers
    const centers = await Center.find(centerFilter)
      .populate('reseller', 'businessName name email mobile')
      .lean();
    
    if (centers.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No centers found",
        data: {
          year: targetYear,
          month: targetMonth + 1,
          monthName: targetDate.toLocaleString('default', { month: 'long' }),
          isDeadlinePassed,
          summary: {
            totalCenters: 0,
            submitted: 0,
            pending: 0,
            submissionRate: "0%"
          },
          centers: []
        }
      });
    }
    
    // Get all stock closings for the target month
    const stockClosings = await StockClosing.find({
      date: {
        $gte: monthStart,
        $lte: monthEnd
      },
      status: { $in: ["Submitted", "Approved"] }
    })
    .populate('createdBy', 'fullName email')
    .lean();
    
    // Create a map of center-wise submissions
    const submissionsMap = new Map();
    stockClosings.forEach(closing => {
      const centerId = closing.closingCenter?.toString();
      if (centerId && !submissionsMap.has(centerId)) {
        submissionsMap.set(centerId, closing);
      }
    });
    
    // Prepare response data for each center
    let submittedCount = 0;
    const centersData = [];
    
    for (const center of centers) {
      const submission = submissionsMap.get(center._id.toString());
      const hasSubmitted = !!submission;
      
      if (hasSubmitted) submittedCount++;
      
      // Determine submission status
      let submissionStatus = "pending";
      if (hasSubmitted) {
        submissionStatus = "submitted";
      } else if (isDeadlinePassed && !hasSubmitted) {
        submissionStatus = "missed";
      }
      
      centersData.push({
        centerId: center._id,
        centerName: center.centerName,
        centerCode: center.centerCode,
        centerType: center.centerType,
        reseller: center.reseller || null,
        submissionStatus: submissionStatus, // "submitted", "pending", or "missed"
        submittedOn: submission ? submission.createdAt : null,
        submittedBy: submission ? submission.createdBy : null,
        reportId: submission ? submission._id : null,
        remarks: submission 
          ? `Report submitted on ${new Date(submission.createdAt).toLocaleDateString()}`
          : (isDeadlinePassed ? "Report not submitted by deadline" : "Awaiting submission"),
        lastDateToSubmit: lastDayOfMonth
      });
    }
    
    // Calculate submission rate
    const submissionRate = ((submittedCount / centers.length) * 100).toFixed(2);
    
    res.status(200).json({
      success: true,
      message: `Stock closing report status for ${targetDate.toLocaleString('default', { month: 'long' })} ${targetYear}`,
      data: {
        year: targetYear,
        month: targetMonth + 1,
        monthName: targetDate.toLocaleString('default', { month: 'long' }),
        monthStart,
        monthEnd,
        lastSubmissionDate: lastDayOfMonth,
        isDeadlinePassed,
        checkDate: today,
        summary: {
          totalCenters: centers.length,
          submitted: submittedCount,
          pending: centers.length - submittedCount,
          missed: isDeadlinePassed ? (centers.length - submittedCount) : 0,
          submissionRate: submissionRate + "%"
        },
        centers: centersData
      }
    });
    
  } catch (error) {
    console.error("Error getting monthly stock closing status:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
};