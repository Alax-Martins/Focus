import * as documentService from '../services/document.service.js';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { AppError } from '../utils/errorHandler.js';

const upload = multer({ storage: multer.memoryStorage() });

export const uploadDocument = [
  upload.single('file'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        throw new AppError('File is required', 400);
      }

      let content = '';
      
      // Extract text based on file type
      if (req.file.mimetype === 'application/pdf') {
        const pdfData = await pdfParse(req.file.buffer);
        content = pdfData.text;
      } else if (req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                 req.file.mimetype === 'application/msword') {
        const result = await mammoth.extractRawText({ buffer: req.file.buffer });
        content = result.value;
      } else if (req.file.mimetype === 'text/plain') {
        content = req.file.buffer.toString('utf-8');
      }

      const document = await documentService.saveDocument(
        req.user.userId,
        {
          ...req.file,
          content
        },
        req.body.objective_id || null
      );

      // Auto-analyze document
      const analyzed = await documentService.analyzeDocument(document.id, req.user.userId);

      res.status(201).json(analyzed);
    } catch (error) {
      next(error);
    }
  }
];

export const getDocuments = async (req, res, next) => {
  try {
    const documents = await documentService.getDocuments(req.user.userId, req.query);
    res.json(documents);
  } catch (error) {
    next(error);
  }
};

export const getDocument = async (req, res, next) => {
  try {
    const document = await documentService.getDocumentById(req.params.id, req.user.userId);
    res.json(document);
  } catch (error) {
    next(error);
  }
};

export const analyzeDocument = async (req, res, next) => {
  try {
    const analyzed = await documentService.analyzeDocument(req.params.id, req.user.userId);
    res.json(analyzed);
  } catch (error) {
    next(error);
  }
};

export const deleteDocument = async (req, res, next) => {
  try {
    await documentService.deleteDocument(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

