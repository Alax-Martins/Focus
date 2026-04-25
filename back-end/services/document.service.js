import { getDb } from '../database/database.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(dirname(dirname(__filename)));

export const saveDocument = async (userId, fileData, objectiveId = null) => {
  const db = getDb();
  
  const uploadsDir = path.join(process.cwd(), 'uploads');
  await fs.mkdir(uploadsDir, { recursive: true });

  const filename = `${Date.now()}_${fileData.originalname}`;
  const filePath = path.join(uploadsDir, filename);

  await fs.writeFile(filePath, fileData.buffer);

  const result = await db.run(
    `INSERT INTO documents (user_id, objective_id, filename, original_filename, file_path, file_type, content)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [userId, objectiveId, filename, fileData.originalname, filePath, fileData.mimetype, fileData.content || null]
  );

  return getDocumentById(result.lastID, userId);
};

export const getDocumentById = async (documentId, userId) => {
  const db = getDb();
  const document = await db.get('SELECT * FROM documents WHERE id = ? AND user_id = ?', [documentId, userId]);
  
  if (!document) {
    throw new Error('Document not found');
  }

  return document;
};

export const getDocuments = async (userId, filters = {}) => {
  const db = getDb();
  
  let query = 'SELECT * FROM documents WHERE user_id = ?';
  const params = [userId];

  if (filters.objective_id) {
    query += ' AND objective_id = ?';
    params.push(filters.objective_id);
  }

  query += ' ORDER BY created_at DESC';

  return await db.all(query, params);
};

export const analyzeDocument = async (documentId, userId) => {
  const db = getDb();
  const document = await getDocumentById(documentId, userId);

  const content = document.content || '';
  const lines = content.split('\n').filter(line => line.trim().length > 0);
  
  // Common subject patterns in Brazilian exam syllabi
  const subjectPatterns = [
    /^(?:DISCIPLINA|MATÉRIA|ÁREA|CONTEÚDO|ASSUNTO)[\s:]+(.+)/i,
    /^(\d+\.?\s*)?(PORTUGUÊS|MATEMÁTICA|HISTÓRIA|GEOGRAFIA|FÍSICA|QUÍMICA|BIOLOGIA|DIREITO|ADMINISTRAÇÃO|ECONOMIA|CONTABILIDADE|INFORMÁTICA|INGLÊS|ESPANHOL|RACIOCÍNIO\s+LÓGICO|ATUALIDADES|ÉTICA|LEGISLAÇÃO)/i,
    /^([A-ZÁÊÔÇÃÕ][A-ZÁÊÔÇÃÕ\s]+(?:DO|DA|DE|DOS|DAS)?\s*[A-ZÁÊÔÇÃÕ\s]+):/i
  ];

  const extractedData = {
    subjects: [],
    tasks: []
  };

  let currentSubject = null;
  let currentSubjectTasks = [];
  let taskOrder = 0;

  lines.forEach((line, index) => {
    const trimmedLine = line.trim();
    if (!trimmedLine) return;

    // Try to identify a subject
    let isSubject = false;
    for (const pattern of subjectPatterns) {
      const match = trimmedLine.match(pattern);
      if (match) {
        // Save previous subject if exists
        if (currentSubject && currentSubjectTasks.length > 0) {
          extractedData.subjects.push({
            name: currentSubject,
            tasks: currentSubjectTasks
          });
        }
        
        // Start new subject
        currentSubject = match[1] || match[0].replace(/^[\d\.\)\s:-]+/i, '').trim();
        currentSubjectTasks = [];
        isSubject = true;
        break;
      }
    }

    if (!isSubject) {
      // Try to extract tasks/topics
      const taskPatterns = [
        /^(\d+[\.\)])\s*(.+)/i,  // Numbered items: 1. 2. 3.
        /^([a-z][\.\)])\s*(.+)/i,  // Lettered items: a. b. c.
        /^[-*•]\s*(.+)/i,  // Bullet points
        /^(.+):\s*(.+)/i,  // Colon separated
        /^(\d+\.\d+)\s*(.+)/i  // Sub-numbered: 1.1, 1.2
      ];

      for (const pattern of taskPatterns) {
        const match = trimmedLine.match(pattern);
        if (match) {
          const taskTitle = match[2] || match[1] || trimmedLine;
          const task = {
            title: taskTitle.trim(),
            description: trimmedLine,
            order: taskOrder++,
            subject: currentSubject || 'Geral'
          };
          
          if (currentSubject) {
            currentSubjectTasks.push(task);
          }
          extractedData.tasks.push(task);
          break;
        }
      }
    }
  });

  // Save last subject
  if (currentSubject && currentSubjectTasks.length > 0) {
    extractedData.subjects.push({
      name: currentSubject,
      tasks: currentSubjectTasks
    });
  }

  // If no subjects found, organize all tasks under "Geral"
  if (extractedData.subjects.length === 0 && extractedData.tasks.length > 0) {
    extractedData.subjects.push({
      name: 'Geral',
      tasks: extractedData.tasks
    });
  }

  // Assign colors to subjects
  const subjectColors = {
    'PORTUGUÊS': '#3B82F6', // Azul
    'MATEMÁTICA': '#10B981', // Verde
    'INGLÊS': '#EF4444', // Vermelho
    'HISTÓRIA': '#F59E0B', // Laranja
    'GEOGRAFIA': '#8B5CF6', // Roxo
    'FÍSICA': '#06B6D4', // Ciano
    'QUÍMICA': '#EC4899', // Rosa
    'BIOLOGIA': '#84CC16', // Verde claro
    'DIREITO': '#6366F1', // Índigo
    'ADMINISTRAÇÃO': '#F97316', // Laranja escuro
    'ECONOMIA': '#14B8A6', // Teal
    'CONTABILIDADE': '#A855F7', // Roxo claro
    'INFORMÁTICA': '#22C55E', // Verde esmeralda
    'ESPANHOL': '#DC2626', // Vermelho escuro
    'RACIOCÍNIO LÓGICO': '#0EA5E9', // Azul claro
    'ATUALIDADES': '#F43F5E', // Rosa escuro
    'ÉTICA': '#8B5CF6', // Roxo
    'LEGISLAÇÃO': '#6366F1' // Índigo
  };

  extractedData.subjects = extractedData.subjects.map(subject => {
    const upperName = subject.name.toUpperCase();
    let color = null;
    
    // Find matching color
    for (const [key, value] of Object.entries(subjectColors)) {
      if (upperName.includes(key)) {
        color = value;
        break;
      }
    }
    
    // If no match, generate color based on hash
    if (!color) {
      const colors = [
        '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
        '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
      ];
      const hash = subject.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      color = colors[hash % colors.length];
    }
    
    return {
      ...subject,
      color: color,
      topicCount: subject.tasks ? subject.tasks.length : 0
    };
  });

  // Add summary
  extractedData.summary = {
    totalSubjects: extractedData.subjects.length,
    totalTopics: extractedData.tasks.length,
    subjectsWithColors: extractedData.subjects.map(s => ({
      name: s.name,
      color: s.color,
      topicCount: s.topicCount
    }))
  };

  await db.run(
    'UPDATE documents SET extracted_tasks = ? WHERE id = ?',
    [JSON.stringify(extractedData), documentId]
  );

  return {
    ...document,
    extracted_tasks: extractedData
  };
};

export const deleteDocument = async (documentId, userId) => {
  const db = getDb();
  const document = await getDocumentById(documentId, userId);

  try {
    await fs.unlink(document.file_path);
  } catch (error) {
    console.error('Error deleting file:', error);
  }

  await db.run('DELETE FROM documents WHERE id = ?', [documentId]);
  return { success: true };
};

