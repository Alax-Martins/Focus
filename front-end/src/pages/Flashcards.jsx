import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Flashcards.css';

const Flashcards = () => {
  const [flashcards, setFlashcards] = useState([]);
  const [objectives, setObjectives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentCard, setCurrentCard] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [revealedCards, setRevealedCards] = useState(new Set());
  const [formData, setFormData] = useState({
    front: '',
    back: '',
    objective_id: '',
    difficulty: 'medium',
  });

  useEffect(() => {
    fetchFlashcards();
    fetchObjectives();
  }, []);

  const fetchFlashcards = async () => {
    try {
      const response = await axios.get('/api/flashcards');
      setFlashcards(response.data);
    } catch (error) {
      toast.error('Erro ao carregar flashcards');
    } finally {
      setLoading(false);
    }
  };

  const fetchObjectives = async () => {
    try {
      const response = await axios.get('/api/objectives');
      setObjectives(response.data);
    } catch (error) {
      console.error('Error fetching objectives:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/flashcards', formData);
      toast.success('Flashcard criado com sucesso!');
      setShowModal(false);
      setFormData({ front: '', back: '', objective_id: '', difficulty: 'medium' });
      fetchFlashcards();
    } catch (error) {
      toast.error('Erro ao criar flashcard');
    }
  };

  const handleReview = async (flashcardId, success) => {
    try {
      await axios.post(`/api/flashcards/${flashcardId}/review`, { success });
      toast.success(success ? 'Ótimo trabalho! 🎉' : 'Continue praticando! 💪');
      fetchFlashcards();
    } catch (error) {
      toast.error('Erro ao revisar flashcard');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este flashcard?')) return;
    try {
      await axios.delete(`/api/flashcards/${id}`);
      toast.success('Flashcard excluído!');
      fetchFlashcards();
    } catch (error) {
      toast.error('Erro ao excluir flashcard');
    }
  };

  const getDueForReview = () => {
    return flashcards.filter(
      (card) => !card.next_review || new Date(card.next_review) <= new Date()
    );
  };

  const toggleReveal = (cardId) => {
    const newRevealed = new Set(revealedCards);
    if (newRevealed.has(cardId)) {
      newRevealed.delete(cardId);
    } else {
      newRevealed.add(cardId);
    }
    setRevealedCards(newRevealed);
  };

  if (loading) {
    return <div className="loading">Carregando flashcards...</div>;
  }

  const dueCards = getDueForReview();

  return (
    <div className="flashcards">
      <div className="page-header">
        <h1>Flashcards</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Novo Flashcard
        </button>
      </div>

      {dueCards.length > 0 && (
        <div className="review-section">
          <h2>📚 Revisar ({dueCards.length} cards)</h2>
          {currentCard ? (
            <div className="flashcard-review">
              <div
                className={`flashcard ${flipped ? 'flipped' : ''}`}
                onClick={() => setFlipped(!flipped)}
              >
                <div className="flashcard-front">
                  <p>{currentCard.front}</p>
                </div>
                <div className="flashcard-back">
                  <p>{currentCard.back}</p>
                </div>
              </div>
              <div className="review-actions">
                <button
                  className="btn-error"
                  onClick={() => {
                    handleReview(currentCard.id, false);
                    const remaining = dueCards.filter((c) => c.id !== currentCard.id);
                    setCurrentCard(remaining[0] || null);
                    setFlipped(false);
                  }}
                >
                  ❌ Errei
                </button>
                <button
                  className="btn-success"
                  onClick={() => {
                    handleReview(currentCard.id, true);
                    const remaining = dueCards.filter((c) => c.id !== currentCard.id);
                    setCurrentCard(remaining[0] || null);
                    setFlipped(false);
                  }}
                >
                  ✅ Acertei
                </button>
              </div>
            </div>
          ) : (
            <button
              className="btn-primary"
              onClick={() => setCurrentCard(dueCards[0])}
            >
              Começar Revisão
            </button>
          )}
        </div>
      )}

      <div className="flashcards-grid">
        {flashcards.map((flashcard) => {
          const isRevealed = revealedCards.has(flashcard.id);
          return (
            <div key={flashcard.id} className="flashcard-item">
              <div className="flashcard-header">
                <span className={`difficulty-badge ${flashcard.difficulty}`}>
                  {flashcard.difficulty}
                </span>
                <button
                  className="btn-icon"
                  onClick={() => handleDelete(flashcard.id)}
                >
                  🗑️
                </button>
              </div>
              <div className="flashcard-content">
                <div className="flashcard-side">
                  <strong>Pergunta:</strong>
                  <p>{flashcard.front}</p>
                </div>
                <div className="flashcard-side">
                  <strong>Resposta:</strong>
                  {isRevealed ? (
                    <p>{flashcard.back}</p>
                  ) : (
                    <div className="flashcard-hidden">
                      <p className="hidden-text">••••••••</p>
                      <button
                        className="btn-secondary"
                        onClick={() => toggleReveal(flashcard.id)}
                      >
                        👁️ Revelar Resposta
                      </button>
                    </div>
                  )}
                </div>
                {isRevealed && (
                  <button
                    className="btn-secondary"
                    onClick={() => toggleReveal(flashcard.id)}
                    style={{ marginTop: '10px' }}
                  >
                    🔒 Ocultar Resposta
                  </button>
                )}
              </div>
              {flashcard.next_review && (
                <div className="flashcard-meta">
                  Próxima revisão: {new Date(flashcard.next_review).toLocaleDateString('pt-BR')}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Novo Flashcard</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Frente</label>
                <textarea
                  value={formData.front}
                  onChange={(e) => setFormData({ ...formData, front: e.target.value })}
                  rows={3}
                  required
                  placeholder="Pergunta ou conceito"
                />
              </div>
              <div className="form-group">
                <label>Verso</label>
                <textarea
                  value={formData.back}
                  onChange={(e) => setFormData({ ...formData, back: e.target.value })}
                  rows={3}
                  required
                  placeholder="Resposta ou explicação"
                />
              </div>
              <div className="form-group">
                <label>Dificuldade</label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                >
                  <option value="easy">Fácil</option>
                  <option value="medium">Média</option>
                  <option value="hard">Difícil</option>
                </select>
              </div>
              <div className="form-group">
                <label>Objetivo (opcional)</label>
                <select
                  value={formData.objective_id}
                  onChange={(e) => setFormData({ ...formData, objective_id: e.target.value })}
                >
                  <option value="">Nenhum</option>
                  {objectives.map((obj) => (
                    <option key={obj.id} value={obj.id}>
                      {obj.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Flashcards;

