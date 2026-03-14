import SpeechToText from './components/SpeechToText';
import './index.css';

function App() {
  return (
    <div className="min-h-screen bg-[#05070a] py-12 px-4 selection:bg-emerald-500/30">
      <header className="max-w-6xl mx-auto mb-16 text-center">
        <h1 className="text-5xl font-black tracking-tighter text-white mb-4">
          VOICE <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">ORDER</span>
        </h1>
        <div className="h-1 w-24 bg-emerald-500 mx-auto rounded-full" />
      </header>
      
      <main>
        <SpeechToText />
      </main>
      
      <footer className="mt-20 text-center text-slate-600 text-sm">
        © 2026 AI Restaurant Order Parser • Professional System
      </footer>
    </div>
  );
}

export default App;