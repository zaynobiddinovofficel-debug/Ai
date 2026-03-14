import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  Square,
  Trash2,
  Send,
  Loader2,
  Utensils,
  Hash,
  Info,
  Play,
} from "lucide-react";
import { useMediaRecorder } from "../hooks/useMediaRecorder";
import { fetchOrderAnalysis } from "../services/api";

const MotionDiv = motion.div;

const SpeechToText = () => {
  const {
    isRecording,
    startRecording,
    stopRecording,
    audioUrl,
    audioBlob,
    clearAudio,
  } = useMediaRecorder();

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleProcess = async () => {
    if (!audioBlob) {
      setError("Avval ovoz yozib oling.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await fetchOrderAnalysis(audioBlob);

      if (data === "Mavzudan chiqdingiz") {
        setError("Mavzudan chiqdingiz. Iltimos, faqat buyurtma bering.");
        setResult(null);
      } else {
        setResult(data);
      }
    } catch {
      setError("Server bilan bog'lanishda xatolik.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 p-6">
      <MotionDiv
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-slate-900/40 border border-slate-800 rounded-[3rem] p-10 backdrop-blur-xl shadow-2xl"
      >
        <div className="flex flex-col items-center gap-12 text-center">
          <header>
            <h2 className="text-3xl font-bold text-white mb-2">
              Ovozli Buyurtma
            </h2>
            <p className="text-slate-500">
              Ovozni yozish uchun mikrofonni bosing
            </p>
          </header>

          <div className="relative">
            <AnimatePresence>
              {isRecording && (
                <MotionDiv
                  initial={{ scale: 1, opacity: 0.5 }}
                  animate={{ scale: 1.8, opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute inset-0 bg-emerald-500 rounded-full"
                />
              )}
            </AnimatePresence>

            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`relative z-10 p-12 rounded-full shadow-2xl transition-all active:scale-95 ${
                isRecording
                  ? "bg-red-500"
                  : "bg-emerald-500 hover:bg-emerald-400"
              }`}
            >
              {isRecording ? (
                <Square size={40} className="text-white fill-current" />
              ) : (
                <Mic size={40} className="text-white" />
              )}
            </button>
          </div>

          <div className="w-full space-y-6">
            {audioUrl && (
              <div className="flex items-center gap-4 bg-black/30 p-4 rounded-2xl border border-slate-800">
                <audio src={audioUrl} controls className="flex-1 h-8" />
                <button
                  onClick={clearAudio}
                  className="text-red-400 hover:bg-red-400/10 p-2 rounded-lg transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            )}

            <button
              onClick={handleProcess}
              disabled={loading}
              className="w-full py-5 bg-gradient-to-r from-emerald-600 to-cyan-600 rounded-2xl font-bold text-white text-lg shadow-lg hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Send size={22} />
              )}
              Buyurtmani yuborish
            </button>
          </div>
        </div>
      </MotionDiv>

      <div className="flex flex-col gap-6">
        <AnimatePresence mode="wait">
          {loading ? (
            <MotionDiv
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col items-center justify-center bg-slate-900/20 rounded-[3rem] border-2 border-dashed border-slate-800"
            >
              <div className="w-20 h-20 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-6" />
              <p className="text-emerald-400 font-medium animate-pulse">
                Gemini tahlil qilmoqda...
              </p>
            </MotionDiv>
          ) : error ? (
            <MotionDiv
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="p-10 bg-red-500/10 border border-red-500/20 rounded-[3rem] text-center"
            >
              <Info size={48} className="text-red-500 mx-auto mb-4" />
              <p className="text-red-400 font-bold">{error}</p>
            </MotionDiv>
          ) : result ? (
            <MotionDiv
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="flex gap-4">
                <div className="flex-1 bg-slate-900 p-6 rounded-3xl border border-slate-800">
                  <Hash className="text-emerald-500 mb-2" size={20} />
                  <p className="text-xs text-slate-500 uppercase font-bold tracking-widest">
                    Stol
                  </p>
                  <p className="text-3xl font-black">{result.stol ?? "—"}</p>
                </div>

                <div className="flex-1 bg-slate-900 p-6 rounded-3xl border border-slate-800">
                  <Utensils className="text-cyan-500 mb-2" size={20} />
                  <p className="text-xs text-slate-500 uppercase font-bold tracking-widest">
                    Holat
                  </p>
                  <p className="text-2xl font-black capitalize">
                    {result.holat}
                  </p>
                </div>
              </div>

              <div className="bg-slate-900 rounded-[2.5rem] border border-slate-800 overflow-hidden shadow-2xl">
                <div className="p-6 border-b border-slate-800 bg-slate-800/30 font-bold text-slate-200">
                  Buyurtmalar ro'yxati
                </div>

                <div className="p-6 space-y-3">
                  {result.buyurtmalar?.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-4 bg-black/20 rounded-2xl border border-slate-800/50"
                    >
                      <div>
                        <p className="text-white font-bold text-lg">
                          {item.nomi}
                        </p>
                        {item.turi && (
                          <p className="text-slate-500 text-sm italic">
                            {item.turi}
                          </p>
                        )}
                      </div>

                      <div className="bg-emerald-500/10 text-emerald-500 px-4 py-2 rounded-xl font-black border border-emerald-500/20">
                        x{item.soni}
                      </div>
                    </div>
                  ))}
                </div>

                {result.izoh && (
                  <div className="p-4 bg-cyan-500/5 text-cyan-400 text-sm border-t border-slate-800">
                    💡 <b>Izoh:</b> {result.izoh}
                  </div>
                )}
              </div>
            </MotionDiv>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center opacity-30 text-slate-500 border-2 border-dashed border-slate-800 rounded-[3rem]">
              <Play size={64} className="mb-4" />
              <p className="text-xl">Natija kutish...</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SpeechToText;
