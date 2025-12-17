"use client";
import { useState, useEffect } from 'react';
import { Volume2, StopCircle, Mic } from 'lucide-react'; // Icon cho đẹp

export default function TextToSpeech() {
  const [text, setText] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // 1. Lấy danh sách giọng đọc từ máy tính/trình duyệt
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      
      // Mặc định chọn giọng Tiếng Việt (nếu có) hoặc Tiếng Anh đầu tiên
      const vnVoice = availableVoices.find(v => v.lang.includes('vi'));
      setSelectedVoice(vnVoice || availableVoices[0]);
    };

    loadVoices();
    
    // Chrome cần cái này để load giọng kịp thời
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  // 2. Hàm Đọc
  const handleSpeak = () => {
    if (!text) return;

    // Dừng cái đang đọc (nếu có)
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    
    // Tốc độ và cao độ (có thể chỉnh nếu muốn)
    utterance.rate = 1; 
    utterance.pitch = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // 3. Hàm Dừng
  const handleStop = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex items-center justify-center p-4 font-sans">
      <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-700">
        
        {/* Tiêu đề */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-blue-600 rounded-lg">
            <Mic size={24} />
          </div>
          <h1 className="text-2xl font-bold">Chuyển văn bản thành giọng nói</h1>
        </div>

        {/* Ô nhập liệu */}
        <textarea
          className="w-full h-40 bg-slate-900 border border-slate-700 rounded-xl p-4 text-slate-200 focus:outline-none focus:border-blue-500 mb-4 resize-none"
          placeholder="Nhập nội dung bạn muốn đọc vào đây..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        ></textarea>

        {/* Chọn giọng đọc */}
        <div className="mb-6">
          <label className="block text-sm text-slate-400 mb-2">Chọn giọng đọc:</label>
          <select 
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm focus:outline-none"
            onChange={(e) => {
              const voice = voices.find(v => v.name === e.target.value);
              if (voice) setSelectedVoice(voice);
            }}
          >
            {voices.map((voice) => (
              <option key={voice.name} value={voice.name}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        </div>

        {/* Nút bấm */}
        <div className="flex gap-4">
          <button
            onClick={handleSpeak}
            disabled={!text}
            className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Volume2 size={20} />
            {isSpeaking ? "Đang đọc..." : "Đọc ngay"}
          </button>

          <button
            onClick={handleStop}
            className="px-6 bg-red-600 hover:bg-red-500 text-white rounded-xl flex items-center justify-center transition"
          >
            <StopCircle size={24} />
          </button>
        </div>

      </div>
    </div>
  );
}