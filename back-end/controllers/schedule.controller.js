import * as scheduleService from '../services/schedule.service.js';
import * as taskService from '../services/task.service.js';
import * as documentService from '../services/document.service.js';
import { AppError } from '../utils/errorHandler.js';

export const createSchedule = async (req, res, next) => {
  try {
    const schedule = await scheduleService.createSchedule(req.user.userId, req.body);
    res.status(201).json(schedule);
  } catch (error) {
    next(error);
  }
};

export const getSchedules = async (req, res, next) => {
  try {
    const schedules = await scheduleService.getSchedules(req.user.userId, req.query);
    res.json(schedules);
  } catch (error) {
    next(error);
  }
};

export const getSchedule = async (req, res, next) => {
  try {
    const schedule = await scheduleService.getScheduleById(req.params.id, req.user.userId);
    res.json(schedule);
  } catch (error) {
    next(error);
  }
};

export const updateSchedule = async (req, res, next) => {
  try {
    const schedule = await scheduleService.updateSchedule(req.params.id, req.user.userId, req.body);
    res.json(schedule);
  } catch (error) {
    next(error);
  }
};

export const deleteSchedule = async (req, res, next) => {
  try {
    await scheduleService.deleteSchedule(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const generateAutoSchedule = async (req, res, next) => {
  try {
    const { objective_id, preferences } = req.body;

    if (!objective_id) {
      throw new AppError('objective_id is required', 400);
    }

    const tasks = await taskService.getTasks(req.user.userId, { objective_id, status: 'pending' });
    
    if (tasks.length === 0) {
      throw new AppError('No tasks found for this objective', 404);
    }

    const schedules = await scheduleService.generateAutoSchedule(
      req.user.userId,
      objective_id,
      tasks,
      preferences
    );

    res.json(schedules);
  } catch (error) {
    next(error);
  }
};

export const generateScheduleFromDocument = async (req, res, next) => {
  try {
    const { document_id, objective_id, preferences } = req.body;

    if (!document_id) {
      throw new AppError('document_id is required', 400);
    }

    if (!objective_id) {
      throw new AppError('objective_id is required', 400);
    }

    // Get document
    const document = await documentService.getDocumentById(document_id, req.user.userId);
    
    if (!document) {
      throw new AppError('Documento não encontrado', 404);
    }
    
    // Analyze document if not already analyzed
    let analyzedDocument = document;
    if (!document.extracted_tasks) {
      try {
        analyzedDocument = await documentService.analyzeDocument(document_id, req.user.userId);
      } catch (analyzeError) {
        console.error('Error analyzing document:', analyzeError);
        throw new AppError('Erro ao analisar documento. Por favor, tente novamente.', 500);
      }
    }

    // Parse extracted data (now includes subjects)
    let extractedData;
    try {
      extractedData = analyzedDocument.extracted_tasks 
        ? JSON.parse(analyzedDocument.extracted_tasks)
        : { subjects: [], tasks: [] };
    } catch (parseError) {
      console.error('Error parsing extracted_tasks:', parseError);
      throw new AppError('Erro ao processar dados do documento. Por favor, analise o documento novamente.', 400);
    }

    // Backward compatibility: if it's an array, convert to new format
    if (Array.isArray(extractedData)) {
      extractedData = {
        subjects: [{ name: 'Geral', tasks: extractedData }],
        tasks: extractedData
      };
    }

    if (!extractedData.subjects || extractedData.subjects.length === 0) {
      throw new AppError('Nenhuma matéria encontrada no documento. Por favor, analise o documento primeiro.', 404);
    }

    // Create tasks organized by subject
    const createdTasks = [];
    const subjectMap = new Map();

    for (const subject of extractedData.subjects) {
      // Validate subject structure
      if (!subject || !subject.name) {
        console.warn('Subject without name, skipping:', subject);
        continue;
      }

      const subjectTasks = [];
      const tasks = subject.tasks || [];
      
      for (const extractedTask of tasks) {
        // Validate task structure
        if (!extractedTask || !extractedTask.title) {
          console.warn('Task without title, skipping:', extractedTask);
          continue;
        }

        try {
          const task = await taskService.createTask(req.user.userId, {
            objective_id,
            title: extractedTask.title || 'Tarefa sem título',
            description: extractedTask.description || extractedTask.title || '',
            priority: 'medium',
            estimated_time: 60 // Default 1 hour
          });
          subjectTasks.push(task);
          createdTasks.push(task);
        } catch (taskError) {
          console.error('Error creating task:', taskError);
          // Continue with next task instead of failing completely
          continue;
        }
      }
      
      if (subjectTasks.length > 0) {
        subjectMap.set(subject.name, subjectTasks);
      }
    }

    if (createdTasks.length === 0) {
      throw new AppError('Nenhuma tarefa pôde ser criada a partir do documento. Verifique se o documento contém conteúdo válido.', 400);
    }

    // Generate intelligent schedule distributing subjects evenly
    const schedules = await scheduleService.generateIntelligentSchedule(
      req.user.userId,
      objective_id,
      Array.from(subjectMap.entries()),
      preferences || {}
    );

    res.json({
      schedules,
      subjects: Array.from(subjectMap.keys()),
      totalTasks: createdTasks.length
    });
  } catch (error) {
    console.error('Error in generateScheduleFromDocument:', error);
    // Log more details for debugging
    if (error.stack) {
      console.error('Stack trace:', error.stack);
    }
    next(error);
  }
};

