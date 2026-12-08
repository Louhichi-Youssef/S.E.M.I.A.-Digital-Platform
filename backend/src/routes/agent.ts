import { Router } from 'express';
import multer from 'multer';
import * as XLSX from 'xlsx';
import rateLimit from 'express-rate-limit';
import { authenticate, requireAdmin } from '../middleware/authenticate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { analyzeExcelData } from '../services/agent.service.js';

export const agentRouter = Router();

// ── Rate limiter: max 10 requests per 15 minutes per IP ───────────────────
const agentRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many analysis requests. Please wait before trying again.',
  },
});

// ── Multer: memory storage, Excel only, 5 MB limit ────────────────────────
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'application/octet-stream', // generic binary — validate by extension too
    ];
    const ext = file.originalname.toLowerCase().split('.').pop();
    if (!['xlsx', 'xls'].includes(ext ?? '') || !allowed.includes(file.mimetype)) {
      return cb(new AppError('Only Excel files (.xlsx, .xls) are accepted.', 400));
    }
    cb(null, true);
  },
});

// ── POST /api/agent/analyze ───────────────────────────────────────────────
agentRouter.post(
  '/analyze',
  agentRateLimit,
  authenticate,
  requireAdmin,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('No file uploaded. Send a multipart/form-data request with field "file".', 400);
    }

    // Parse workbook from buffer
    let workbook: XLSX.WorkBook;
    try {
      workbook = XLSX.read(req.file.buffer, { type: 'buffer', cellDates: true });
    } catch {
      throw new AppError('Failed to parse the uploaded file. Make sure it is a valid Excel workbook.', 400);
    }

    const sheetNames = workbook.SheetNames;
    if (!sheetNames.length) {
      throw new AppError('The workbook contains no sheets.', 400);
    }

    // Parse ALL sheets, flatten into one array with a __sheet column
    const allRows: object[] = [];
    for (const name of sheetNames) {
      const ws = workbook.Sheets[name];
      const rows = XLSX.utils.sheet_to_json<object>(ws, { defval: null });
      if (rows.length > 0) {
        for (const row of rows) {
          allRows.push({ __sheet: name, ...(row as object) });
        }
      }
    }

    if (allRows.length === 0) {
      throw new AppError('All sheets in this workbook are empty. Please upload a file with data.', 400);
    }

    const lang = typeof req.body.lang === 'string' ? req.body.lang : 'fr';

    // Call Gemini and return result
    const result = await analyzeExcelData(allRows, sheetNames, lang);

    res.json({
      status: 'ok',
      meta: {
        fileName: req.file.originalname,
        fileSize: req.file.size,
        sheets: sheetNames,
        totalRows: allRows.length,
      },
      data: result,
    });
  })
);
