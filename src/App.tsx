/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  Plus, 
  Minus, 
  RotateCcw, 
  UserPlus, 
  Trash2, 
  Settings2, 
  Heart, 
  ChevronDown, 
  ChevronUp,
  Edit2,
  Check,
  X,
  Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Player = {
  id: string;
  name: string;
  score: number;
  history: number[];
};

type WinCondition = 'first-to-wins' | 'first-to-loses';

type GameConfig = {
  targetScore: number;
  winCondition: WinCondition;
};

export default function App() {
  // --- State ---
  const [players, setPlayers] = useState<Player[]>([]);
  const [config, setConfig] = useState<GameConfig>({
    targetScore: 100,
    winCondition: 'first-to-loses',
  });
  const [newPlayerName, setNewPlayerName] = useState('');
  const [roundScores, setRoundScores] = useState<Record<string, string>>({});
  const [showSettings, setShowSettings] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [showSarahMessage, setShowSarahMessage] = useState(false);
  const [dealerId, setDealerId] = useState<string | null>(null);

  // --- Persistence ---
  useEffect(() => {
    const savedPlayers = localStorage.getItem('sarah_score_players');
    const savedConfig = localStorage.getItem('sarah_score_config');
    const savedDealerId = localStorage.getItem('sarah_score_dealer_id');
    if (savedPlayers) setPlayers(JSON.parse(savedPlayers));
    if (savedConfig) setConfig(JSON.parse(savedConfig));
    if (savedDealerId) setDealerId(savedDealerId);
  }, []);

  // Initialize dealer if not set
  useEffect(() => {
    if (!dealerId && players.length > 0) {
      setDealerId(players[0].id);
    }
  }, [players, dealerId]);

  useEffect(() => {
    localStorage.setItem('sarah_score_players', JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem('sarah_score_config', JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    if (dealerId) localStorage.setItem('sarah_score_dealer_id', dealerId);
  }, [dealerId]);

  // --- Actions ---
  const addPlayer = () => {
    if (!newPlayerName.trim()) return;
    const newPlayer: Player = {
      id: crypto.randomUUID(),
      name: newPlayerName.trim(),
      score: 0,
      history: [],
    };
    setPlayers([...players, newPlayer]);
    if (!dealerId) setDealerId(newPlayer.id);
    setNewPlayerName('');
  };

  const removePlayer = (id: string) => {
    const newPlayers = players.filter(p => p.id !== id);
    setPlayers(newPlayers);
    if (dealerId === id) {
      setDealerId(newPlayers.length > 0 ? newPlayers[0].id : null);
    }
  };

  const applyRound = () => {
    const updatedPlayers = players.map(player => {
      const roundScore = parseInt(roundScores[player.id] || '0');
      if (isNaN(roundScore)) return player;
      return {
        ...player,
        score: player.score + roundScore,
        history: [...player.history, roundScore],
      };
    });
    setPlayers(updatedPlayers);
    setRoundScores({});

    // Move dealer
    if (players.length > 1) {
      const currentIndex = players.findIndex(p => p.id === dealerId);
      const nextIndex = (currentIndex + 1) % players.length;
      setDealerId(players[nextIndex].id);
    }
  };

  const resetGame = () => {
    setPlayers(players.map(p => ({ ...p, score: 0, history: [] })));
    setShowResetConfirm(false);
  };

  const updateIndividualScore = (id: string, newScore: number) => {
    setPlayers(players.map(p => p.id === id ? { ...p, score: newScore } : p));
    setEditingPlayerId(null);
  };

  const toggleSign = (id: string, forceSign: 1 | -1) => {
    setRoundScores(prev => {
      const currentVal = prev[id] || '';
      if (!currentVal) return prev;
      const num = Math.abs(parseInt(currentVal));
      if (isNaN(num)) return prev;
      return { ...prev, [id]: (num * forceSign).toString() };
    });
  };

  const handleRoundInputChange = (id: string, val: string) => {
    setRoundScores(prev => ({ ...prev, [id]: val }));
  };

  const getWinnerStatus = (player: Player) => {
    if (config.winCondition === 'first-to-wins') {
      return player.score >= config.targetScore;
    } else {
      return player.score >= config.targetScore;
    }
  };

  const sortedPlayers = [...players].sort((a, b) => {
    if (config.winCondition === 'first-to-wins') return b.score - a.score;
    return a.score - b.score;
  });

  return (
    <div className="min-h-screen bg-yellow-50 text-purple-900 font-sans selection:bg-purple-200">
      {/* Header */}
      <header className="bg-purple-700 text-yellow-300 p-6 shadow-lg sticky top-0 z-10 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            Sarah's Scorekeeper <Heart className="fill-yellow-300 w-5 h-5 animate-pulse" />
          </h1>
          <p className="text-xs text-purple-200 mt-1 italic">Made with love for Sarah</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-purple-600 rounded-full transition-colors"
            title="Settings"
          >
            <Settings2 className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setShowResetConfirm(true)}
            className="p-2 hover:bg-purple-600 rounded-full transition-colors"
            title="Reset Game"
          >
            <RotateCcw className="w-6 h-6" />
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 pb-64">
        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-white rounded-2xl shadow-inner mb-6 border-2 border-purple-100"
            >
              <div className="p-4 space-y-4">
                <h2 className="font-bold text-purple-700 flex items-center gap-2">
                  <Settings2 className="w-4 h-4" /> Game Rules
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase text-purple-400 block mb-1">Target Score</label>
                    <input 
                      type="number" 
                      value={config.targetScore}
                      onChange={(e) => setConfig({ ...config, targetScore: parseInt(e.target.value) || 0 })}
                      className="w-full p-2 bg-yellow-50 border-2 border-purple-100 rounded-lg focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase text-purple-400 block mb-1">Condition</label>
                    <select 
                      value={config.winCondition}
                      onChange={(e) => setConfig({ ...config, winCondition: e.target.value as WinCondition })}
                      className="w-full p-2 bg-yellow-50 border-2 border-purple-100 rounded-lg focus:outline-none focus:border-purple-400"
                    >
                      <option value="first-to-loses">First to {config.targetScore} Loses</option>
                      <option value="first-to-wins">First to {config.targetScore} Wins</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t-2 border-purple-50">
                  <h2 className="font-bold text-purple-700 flex items-center gap-2 mb-3">
                    <UserPlus className="w-4 h-4" /> Add Players
                  </h2>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Add player name..."
                      value={newPlayerName}
                      onChange={(e) => setNewPlayerName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addPlayer()}
                      className="flex-1 p-3 rounded-xl border-2 border-purple-200 focus:border-purple-500 focus:outline-none bg-yellow-50 shadow-sm"
                    />
                    <button 
                      onClick={addPlayer}
                      className="bg-purple-600 text-yellow-300 p-3 rounded-xl hover:bg-purple-700 transition-all active:scale-95 shadow-md"
                    >
                      <UserPlus className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Player List */}
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {sortedPlayers.map((player) => {
              const isGameOver = getWinnerStatus(player);
              const isLosing = config.winCondition === 'first-to-loses' && isGameOver;
              const isWinning = config.winCondition === 'first-to-wins' && isGameOver;

              return (
                <motion.div 
                  layout
                  key={player.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={`relative bg-white rounded-2xl p-4 shadow-md border-l-8 ${
                    isLosing ? 'border-red-500 bg-red-50' : 
                    isWinning ? 'border-green-500 bg-green-50' : 
                    'border-purple-600'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-lg flex items-center gap-2">
                        <button 
                          onClick={() => setDealerId(player.id)}
                          className="focus:outline-none transition-transform active:scale-125"
                          title="Set as dealer"
                        >
                          <Star className={`w-5 h-5 transition-all ${
                            player.id === dealerId 
                              ? 'fill-yellow-400 text-yellow-600 animate-pulse scale-110' 
                              : 'text-purple-100 hover:text-purple-200'
                          }`} />
                        </button>
                        {player.name}
                        {player.name.toLowerCase().includes('sarah') && (
                          <span className="text-[10px] bg-yellow-300 text-purple-700 px-2 py-0.5 rounded-full font-normal">
                            Sarah's cute!
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-purple-400">
                        {player.history.length} rounds played
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {editingPlayerId === player.id ? (
                        <div className="flex items-center gap-1">
                          <input 
                            type="number"
                            autoFocus
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="w-16 p-1 border-b-2 border-purple-500 focus:outline-none text-right font-bold"
                          />
                          <button onClick={() => updateIndividualScore(player.id, parseInt(editValue) || 0)} className="text-green-600"><Check className="w-4 h-4"/></button>
                          <button onClick={() => setEditingPlayerId(null)} className="text-red-600"><X className="w-4 h-4"/></button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <span className="text-3xl font-black text-purple-700">{player.score}</span>
                          <button 
                            onClick={() => {
                              setEditingPlayerId(player.id);
                              setEditValue(player.score.toString());
                            }}
                            className="text-purple-300 hover:text-purple-600"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* History Chips */}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {player.history.slice(-5).map((h, i) => (
                      <span key={i} className={`text-[10px] px-1.5 py-0.5 rounded ${h >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {h > 0 ? `+${h}` : h}
                      </span>
                    ))}
                    {player.history.length > 5 && <span className="text-[10px] text-purple-300">...</span>}
                  </div>

                  <button 
                    onClick={() => removePlayer(player.id)}
                    className="absolute -top-2 -right-2 bg-white text-red-400 p-1 rounded-full shadow-sm border border-red-50 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {players.length === 0 && (
          <div className="text-center py-20 text-purple-300">
            <Heart className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>Add some players to start the game!</p>
          </div>
        )}
      </main>

      {/* Round Entry Bar (Fixed Bottom) */}
      {players.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-purple-100 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-20">
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-purple-400">New Round Scores</h4>
              <button 
                onClick={applyRound}
                className="bg-purple-600 text-yellow-300 px-6 py-2 rounded-full font-bold shadow-lg hover:bg-purple-700 transition-all active:scale-95"
              >
                Apply Round
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-hide">
              {players.map(player => (
                <div key={player.id} className="flex-shrink-0 flex flex-col items-center gap-1.5">
                  <span className="text-[10px] font-bold text-purple-600 max-w-[60px] truncate uppercase tracking-tighter flex items-center gap-1">
                    {player.id === dealerId && <Star className="w-2 h-2 fill-yellow-400 text-yellow-500" />}
                    {player.name}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex gap-1">
                      <button 
                        onClick={() => toggleSign(player.id, 1)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold transition-all ${
                          parseInt(roundScores[player.id] || '0') >= 0 
                            ? 'bg-green-500 text-white shadow-sm scale-105' 
                            : 'bg-green-100 text-green-600'
                        }`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => toggleSign(player.id, -1)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold transition-all ${
                          parseInt(roundScores[player.id] || '0') < 0 
                            ? 'bg-red-500 text-white shadow-sm scale-105' 
                            : 'bg-red-100 text-red-600'
                        }`}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                    </div>
                    <input 
                      type="number"
                      placeholder="0"
                      value={roundScores[player.id] || ''}
                      onChange={(e) => handleRoundInputChange(player.id, e.target.value)}
                      className="w-17 p-2 bg-yellow-50 border-2 border-purple-100 rounded-lg text-center focus:outline-none focus:border-purple-500 font-bold text-base shadow-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      <AnimatePresence>
        {showResetConfirm && (
          <div className="fixed inset-0 bg-purple-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-xs w-full shadow-2xl text-center"
            >
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <RotateCcw className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">Reset Scores?</h3>
              <p className="text-purple-400 text-sm mb-6">This will clear all scores and history but keep the player names.</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-3 rounded-xl font-bold text-purple-400 hover:bg-purple-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={resetGame}
                  className="flex-1 py-3 rounded-xl font-bold bg-purple-600 text-yellow-300 shadow-lg hover:bg-purple-700 transition-all"
                >
                  Reset
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Hidden Sarah Message */}
      <footer className="py-8 text-center">
        <button 
          onClick={() => setShowSarahMessage(!showSarahMessage)}
          className="text-[10px] text-purple-200 hover:text-purple-400 transition-colors"
        >
          {showSarahMessage ? "Sarah is the best card player ever! ❤️" : "Tap for a secret"}
        </button>
      </footer>
    </div>
  );
}
