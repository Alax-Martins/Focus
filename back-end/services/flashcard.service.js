import { getDb } from '../database/database.js';

export const createFlashcard = async (userId, flashcardData) => {
  const db = getDb();
  
  const {
    objective_id,
    front,
    back,
    difficulty = 'medium'
  } = flashcardData;

  const nextReview = calculateNextReview(difficulty, 0);

  const result = await db.run(
    `INSERT INTO flashcards (user_id, objective_id, front, back, difficulty, next_review)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, objective_id || null, front, back, difficulty, nextReview]
  );

  return getFlashcardById(result.lastID, userId);
};

export const getFlashcardById = async (flashcardId, userId) => {
  const db = getDb();
  const flashcard = await db.get('SELECT * FROM flashcards WHERE id = ? AND user_id = ?', [flashcardId, userId]);
  
  if (!flashcard) {
    throw new Error('Flashcard not found');
  }

  return flashcard;
};

export const getFlashcards = async (userId, filters = {}) => {
  const db = getDb();
  
  let query = 'SELECT * FROM flashcards WHERE user_id = ?';
  const params = [userId];

  if (filters.objective_id) {
    query += ' AND objective_id = ?';
    params.push(filters.objective_id);
  }

  if (filters.due_for_review) {
    query += ' AND (next_review IS NULL OR next_review <= datetime("now"))';
  }

  query += ' ORDER BY next_review ASC, created_at DESC';

  return await db.all(query, params);
};

export const reviewFlashcard = async (flashcardId, userId, success) => {
  const db = getDb();
  const flashcard = await getFlashcardById(flashcardId, userId);

  const newReviewCount = flashcard.review_count + 1;
  const newSuccessCount = success ? flashcard.success_count + 1 : flashcard.success_count;
  const nextReview = calculateNextReview(flashcard.difficulty, newReviewCount, success);

  await db.run(
    `UPDATE flashcards 
     SET review_count = ?, success_count = ?, last_reviewed = datetime("now"), next_review = ?
     WHERE id = ?`,
    [newReviewCount, newSuccessCount, nextReview, flashcardId]
  );

  return getFlashcardById(flashcardId, userId);
};

const calculateNextReview = (difficulty, reviewCount, success = true) => {
  const now = new Date();
  let daysToAdd = 1;

  if (reviewCount === 0) {
    daysToAdd = 1;
  } else if (reviewCount === 1) {
    daysToAdd = success ? 3 : 1;
  } else if (reviewCount === 2) {
    daysToAdd = success ? 7 : 2;
  } else if (reviewCount >= 3) {
    const baseDays = success ? 14 : 3;
    daysToAdd = baseDays * Math.pow(1.5, reviewCount - 3);
  }

  if (difficulty === 'hard') {
    daysToAdd *= 0.7;
  } else if (difficulty === 'easy') {
    daysToAdd *= 1.3;
  }

  const nextReview = new Date(now);
  nextReview.setDate(nextReview.getDate() + Math.ceil(daysToAdd));

  return nextReview.toISOString();
};

export const updateFlashcard = async (flashcardId, userId, updates) => {
  const db = getDb();
  
  const allowedFields = ['front', 'back', 'difficulty'];
  const fieldsToUpdate = Object.keys(updates).filter(key => allowedFields.includes(key));
  
  if (fieldsToUpdate.length === 0) {
    throw new Error('No valid fields to update');
  }

  const flashcard = await db.get('SELECT id FROM flashcards WHERE id = ? AND user_id = ?', [flashcardId, userId]);
  if (!flashcard) {
    throw new Error('Flashcard not found');
  }

  const setClause = fieldsToUpdate.map(field => `${field} = ?`).join(', ');
  const values = fieldsToUpdate.map(field => updates[field]);
  values.push(flashcardId);

  await db.run(
    `UPDATE flashcards SET ${setClause} WHERE id = ?`,
    values
  );

  return getFlashcardById(flashcardId, userId);
};

export const deleteFlashcard = async (flashcardId, userId) => {
  const db = getDb();
  
  const flashcard = await db.get('SELECT id FROM flashcards WHERE id = ? AND user_id = ?', [flashcardId, userId]);
  if (!flashcard) {
    throw new Error('Flashcard not found');
  }

  await db.run('DELETE FROM flashcards WHERE id = ?', [flashcardId]);
  return { success: true };
};

