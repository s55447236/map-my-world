
import React, { useState, useCallback, useRef } from 'react';
import { Share2, Swords, History, X, Trophy, Loader2, GripVertical, Trash2 } from 'lucide-react';
import WorldMap from './components/WorldMap';
import StatsPanel from './components/StatsPanel';
import { COUNTRY_META, QUICK_PROCLAMATIONS } from './constants';
import { getConquestProclamation } from './services/geminiService';
import { Proclamation } from './types';

const fireConfetti = () => {
  const canvas = document.getElementById('confetti') as HTMLCanvasElement;
  if (!canvas) return;
  import('canvas-confetti').then((confetti) => {
    const myConfetti = confetti.create(canvas, { resize: true });
    myConfetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ef4444', '#f97316', '#ffffff'],
      zIndex: 1000
    });
  });
};

const App: React.FC = () => {
  const [conqueredIds, setConqueredIds] = useState<Set<string>>(new Set());
  const [history, setHistory] = useState<string[]>([]);
  const [totalArea, setTotalArea] = useState(0);
  const [proclamation, setProclamation] = useState<Proclamation | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  
  // Track ongoing operations to prevent double clicks/duplicate logic execution
  const processingRef = useRef<Set<string>>(new Set());
  const currentRequestRef = useRef<string | null>(null);

  const removeConquest = useCallback((id: string) => {
    const areaContribution = COUNTRY_META[id]?.area || 1000;
    setConqueredIds(prev => {
      const next = new Set(prev);
      if (!next.has(id)) return prev; // Avoid double subtraction
      next.delete(id);
      return next;
    });
    setHistory(prev => prev.filter(histId => histId !== id));
    setTotalArea(prev => {
      // Logic to prevent area becoming negative or double-subtracted
      if (!conqueredIds.has(id)) return prev;
      return Math.max(0, prev - areaContribution);
    });
  }, [conqueredIds]);

  const handleCountryClick = useCallback(async (id: string, chineseName: string) => {
    // 1. Double-click/Rapid click guard: skip if already processing this ID
    if (processingRef.current.has(id)) return;

    const isAlreadyConquered = conqueredIds.has(id);
    const areaContribution = COUNTRY_META[id]?.area || 1000;

    if (isAlreadyConquered) {
      removeConquest(id);
      if (proclamation?.title.includes(chineseName)) {
        setProclamation(null);
      }
      return;
    }

    // Mark as processing to prevent duplicates
    processingRef.current.add(id);

    try {
      fireConfetti();
      
      // 2. Instant local proclamation
      const localProc = QUICK_PROCLAMATIONS[history.length % QUICK_PROCLAMATIONS.length];
      setProclamation({
        title: `新领土发现：${chineseName}`,
        message: localProc.message
      });

      // 3. Update state
      setConqueredIds(prev => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      setHistory(prev => {
        if (prev.includes(id)) return prev; // Sanity check for duplicates
        return [...prev, id];
      });
      setTotalArea(prev => prev + areaContribution);

      // 4. Background AI Enhancement
      setIsCalculating(true);
      currentRequestRef.current = id;
      
      const proc = await getConquestProclamation(chineseName, history.length + 1);
      
      // Only replace proclamation if user hasn't closed the modal or clicked elsewhere
      if (currentRequestRef.current === id) {
        setProclamation(proc);
      }
    } catch (e) {
      console.warn("AI Proclamation failed, using local template.");
    } finally {
      setIsCalculating(false);
      // Clean up processing state
      processingRef.current.delete(id);
    }
  }, [conqueredIds, history, proclamation, removeConquest]);

  const onDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const onDragOver = (index: number) => {
    if (draggedIndex === null || draggedIndex === index) return;
    const newHistory = [...history];
    const draggedItem = newHistory[draggedIndex];
    newHistory.splice(draggedIndex, 1);
    newHistory.splice(index, 0, draggedItem);
    setHistory(newHistory);
    setDraggedIndex(index);
  };

  const handleShare = () => {
    const text = `我已占领地球 ${conqueredIds.size} 个国家，疆域面积 ${totalArea.toLocaleString()} 平方公里！你也快来扩张版图吧！`;
    if (navigator.share) {
      navigator.share({ title: '占领地球', text: text, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      alert('已复制分享文案到剪贴板！');
    }
  };

  return (
    <div className="relative h-screen w-screen bg-black select-none overflow-hidden">
      <WorldMap conqueredIds={conqueredIds} onCountryClick={handleCountryClick} />

      <div className="absolute top-8 left-8 flex items-center gap-4 z-20 pointer-events-none">
        <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(239,68,68,0.5)]">
          <Swords className="text-white w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-orbitron font-bold tracking-tighter text-white">WORLD CONQUEROR</h1>
          <p className="text-gray-400 text-sm tracking-widest font-bold">地球占领计划</p>
        </div>
      </div>

      <div className="absolute top-8 right-8 z-20 space-y-4">
        <StatsPanel conqueredCount={conqueredIds.size} totalArea={totalArea} />
        <div className="flex gap-2">
          <button onClick={() => setShowHistory(true)} className="flex-1 glass hover:bg-white/10 text-white p-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 border border-white/10">
            <History className="w-5 h-5" />
            <span>征服史</span>
          </button>
          <button onClick={handleShare} className="glass hover:bg-white/10 text-white p-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 border border-white/10">
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {proclamation && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="max-w-md w-full glass p-8 rounded-3xl border-2 border-red-500/50 shadow-[0_0_50px_rgba(239,68,68,0.4)] animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 bg-red-600 rounded-2xl shadow-[0_0_15px_rgba(220,38,38,0.5)]">
                {isCalculating ? <Loader2 className="w-8 h-8 text-white animate-spin" /> : <Trophy className="w-8 h-8 text-white animate-bounce" />}
              </div>
              <button onClick={() => setProclamation(null)} className="text-gray-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <h2 className="text-2xl font-bold mb-4 text-white font-noto">
              {proclamation.title}
            </h2>
            <div className="bg-white/5 p-6 rounded-2xl border border-white/5 mb-8 relative overflow-hidden">
               <p className="text-gray-200 text-lg leading-relaxed italic relative z-10">
                 “{proclamation.message}”
              </p>
              {isCalculating && (
                <div className="absolute bottom-1 right-2 flex items-center gap-1 text-[9px] text-red-500/60 uppercase font-bold tracking-tighter">
                   <span className="animate-pulse">AI 撰写中</span>
                   <Loader2 className="w-2 h-2 animate-spin" />
                </div>
              )}
            </div>
            <button onClick={() => setProclamation(null)} className="w-full font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-95 text-lg bg-red-600 hover:bg-red-500 text-white">
              领命，继续开疆拓土
            </button>
          </div>
        </div>
      )}

      {showHistory && (
        <div className="absolute inset-y-0 right-0 w-80 glass border-l border-white/10 z-40 p-6 flex flex-col transform transition-transform duration-300 ease-out animate-in slide-in-from-right">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <History className="w-5 h-5 text-red-500" /> 征服史
            </h3>
            <button onClick={() => setShowHistory(false)} className="text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            {history.map((id: string, index: number) => (
              <div 
                key={`${id}`} 
                draggable
                onDragStart={() => onDragStart(index)}
                onDragOver={(e) => { e.preventDefault(); onDragOver(index); }}
                onDragEnd={() => setDraggedIndex(null)}
                className={`p-4 bg-white/5 rounded-xl border flex items-center justify-between group transition-all cursor-move ${draggedIndex === index ? 'opacity-30 border-red-500' : 'hover:border-red-500/30 hover:bg-white/10 border-white/5'}`}
              >
                <div className="flex items-center gap-3">
                    <GripVertical className="w-4 h-4 text-gray-600" />
                    <div className="flex flex-col">
                        <span className="text-gray-200 font-medium">{COUNTRY_META[id]?.chineseName || `未知领地 (${id})`}</span>
                        <p className="text-[9px] text-red-500 font-bold uppercase tracking-tighter">第 {index + 1} 站</p>
                    </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <button 
                    onClick={(e) => { e.stopPropagation(); removeConquest(id); }}
                    className="p-1.5 rounded-lg bg-red-500/10 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <p className="text-[10px] text-gray-500 font-orbitron">{(COUNTRY_META[id]?.area || 1000).toLocaleString()} km²</p>
                </div>
              </div>
            ))}
            {history.length === 0 && (
              <div className="text-center mt-20 opacity-40">
                <Swords className="w-12 h-12 mx-auto mb-4 text-gray-600" />
                <p className="text-gray-500">尚未开辟领土</p>
              </div>
            )}
          </div>
          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-[10px] text-gray-500 text-center italic">
              提示：可拖拽调整征服顺序，或点击垃圾桶取消占领
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
