"use client";
import { useState, useEffect } from 'react';
import { Copy, Sparkles, Key, FileJson, Download, ChevronDown, Clapperboard, RefreshCcw } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

// --- CẤU HÌNH ---
const MODEL_NAME = "gemini-2.5-pro"; // Nên dùng bản Pro để viết dài và chi tiết

const VISUAL_STYLES = [
  "Cinematic Realism", "Hyper-Realistic", "Pixar 3D Animation", "Disney Animation", 
  "Anime Studio Ghibli", "Cyberpunk Neon", "Film Noir (Black & White)", 
  "Watercolor Painting", "Low-poly 3D", "Unreal Engine 5 Render",
  "Vintage 1980s VHS", "Documentary Footage", "Drone Cinematography",
  "Macro Photography", "GoPro Action Cam", "Wes Anderson Style",
  "Tim Burton Style", "Blade Runner Style", "Cybernetic Sci-Fi"
];

export default function ManixCloneUltimate() {
  const [apiKey, setApiKey] = useState("");
  const [plot, setPlot] = useState("A young knight must find a lost dragon's egg...");
  const [style, setStyle] = useState("Cinematic Realism");
  const [ratio, setRatio] = useState("16:9");
  const [duration, setDuration] = useState(40);
  
  const [projectBible, setProjectBible] = useState("");
  const [scenes, setScenes] = useState<any[]>([]); 
  const [loadingBible, setLoadingBible] = useState(false);
  const [loadingScenes, setLoadingScenes] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem("MY_GEMINI_KEY");
    if (savedKey) setApiKey(savedKey);
  }, []);

  const handleKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setApiKey(e.target.value);
    localStorage.setItem("MY_GEMINI_KEY", e.target.value);
  };

  // --- PHASE 1: BIBLE (Tạo nhân vật chi tiết) ---
  const handleGenerateBible = async () => {
    if (!apiKey) return alert("Thiếu API Key!");
    setLoadingBible(true);
    setProjectBible("");
    setScenes([]);

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });

      const prompt = `
        Role: Expert Screenwriter & Character Designer.
        Task: Create a highly detailed "Project Bible".
        
        Input Story: "${plot}"
        Visual Style: "${style}"
        
        REQUIREMENTS:
        1. Character descriptions must be EXTREMELY DETAILED (Face shape, eyes, hair style/color, body type, height, specific clothing fabrics/colors).
        2. Setting descriptions must be rich and atmospheric (lighting, textures, weather).
        
        Output: JSON format only.
        Structure:
        {
          "project_bible": {
             "characters": [ { "name": "...", "full_visual_description": "..." } ],
             "setting": "...",
             "lighting_and_atmosphere": "..."
          }
        }
      `;

      const result = await model.generateContent(prompt);
      const text = result.response.text().replace(/```json|```/g, '').trim();
      setProjectBible(text);
    } catch (error: any) {
      alert(`Lỗi: ${error.message}`);
    } finally {
      setLoadingBible(false);
    }
  };

  // --- PHASE 2: SCENES (Ép viết dài và lặp lại) ---
  const handleGenerateScenes = async () => {
    if (!apiKey || !projectBible) return alert("Cần có Bible trước!");
    setLoadingScenes(true);
    const sceneCount = Math.floor(duration / 8);

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });

      const prompt = `
        Role: AI Video Prompt Engineer (Specialist in Runway Gen-3 / Veo).
        Input Bible: ${projectBible}
        Specs: Total ${duration}s, ${sceneCount} scenes (8s each). Style: ${style}. Ratio: ${ratio}.

        CRITICAL INSTRUCTIONS (MUST FOLLOW):
        1. AI Video generators forget details. You MUST REPEAT the full character description and setting description in EVERY SINGLE SCENE.
        2. Do not use pronouns like "she" or "he" alone. Use "[Name], a [short desc]...".
        3. The "action" part must start with the phrase: "Over the next 8 seconds...".
        4. The output style must be dense, descriptive, and prose-like.

        Output: STRICT JSON ARRAY.
        Structure per scene:
        {
            "scene_number": 1,
            "time_range": "0-8s",
            "style_block": "The style is always ${style}. The lighting is...",
            "character_block": "Full visual description of characters visible in this scene (Face, hair, clothes)...",
            "setting_block": "Full description of the environment...",
            "action_block": "Over the next 8 seconds, [Character] [specific movement details]..."
        }
      `;

      const result = await model.generateContent(prompt);
      const text = result.response.text().replace(/```json|```/g, '').trim();
      
      try {
        const jsonScenes = JSON.parse(text);
        setScenes(jsonScenes);
      } catch (e) {
        alert("AI trả về lỗi định dạng JSON. Hãy thử lại!");
      }

    } catch (error: any) {
      alert(`Lỗi: ${error.message}`);
    } finally {
      setLoadingScenes(false);
    }
  };

  // --- HÀM GỘP CHUỖI "CHUẨN MANIX" ---
  // Thứ tự: Style -> Character -> Setting -> Action -> Tech specs
  const getFullPrompt = (s: any) => {
    const fullText = `
      ${s.style_block} 
      ${s.character_block} 
      ${s.setting_block} 
      ${s.action_block}
      ~0.7s headroom before, ~0.8s silence after for transitions.
    `;
    // Xóa xuống dòng thừa và khoảng trắng thừa
    return fullText.replace(/\s+/g, ' ').trim();
  };

  // --- TẢI FILE TXT ---
  const handleDownloadTxt = () => {
    if (scenes.length === 0) return;
    
    let content = `PROJECT: ${plot}\nSTYLE: ${style}\n\n`;
    scenes.forEach((s) => {
      content += `=== SCENE ${s.scene_number} (${s.time_range}) ===\n`;
      content += `${getFullPrompt(s)}\n\n`; 
    });

    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "video_prompts_full.txt";
    document.body.appendChild(element);
    element.click();
  };

  return (
    <div className="min-h-screen bg-[#0f1219] text-slate-300 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-center pb-6 border-b border-slate-800">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Manix Clone Ultimate</h1>
            <p className="text-slate-500 text-sm">Model: <span className="text-yellow-400">{MODEL_NAME}</span></p>
          </div>
          <div className="flex items-center gap-2 bg-[#1e2330] px-3 py-2 rounded border border-slate-700">
             <Key size={16} className={apiKey ? "text-green-500" : "text-gray-500"}/>
             <input 
                type="password" placeholder="Gemini API Key"
                className="bg-transparent border-none outline-none text-sm w-32 text-white"
                value={apiKey} onChange={handleKeyChange}
             />
          </div>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* CỘT TRÁI: SETUP */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[#161b26] border border-slate-800 rounded-xl p-5 shadow-lg">
               <h2 className="font-bold text-white mb-4 border-l-4 border-blue-500 pl-3">1. Project Setup</h2>
               <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase">Cốt truyện</label>
                    <textarea 
                      className="w-full h-28 bg-[#0f1219] border border-slate-700 rounded p-3 text-sm text-white focus:border-blue-500 outline-none"
                      value={plot} onChange={(e) => setPlot(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase">Visual Style</label>
                    <select 
                        className="w-full bg-[#0f1219] border border-slate-700 rounded p-2 text-sm text-white outline-none"
                        value={style} onChange={(e) => setStyle(e.target.value)}
                    >
                        {VISUAL_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                     <div>
                        <label className="text-xs font-bold text-slate-400 uppercase">Tỷ lệ</label>
                        <select 
                            className="w-full bg-[#0f1219] border border-slate-700 rounded p-2 text-sm text-white outline-none"
                            value={ratio} onChange={(e) => setRatio(e.target.value)}
                        >
                            <option>16:9</option> <option>9:16</option> <option>1:1</option>
                        </select>
                     </div>
                     <div>
                        <label className="text-xs font-bold text-slate-400 uppercase">Thời lượng</label>
                        <input 
                          type="number" step="8" className="w-full bg-[#0f1219] border border-slate-700 rounded p-2 text-sm text-white outline-none"
                          value={duration} onChange={(e) => setDuration(Number(e.target.value))}
                        />
                     </div>
                  </div>
                  <button 
                    onClick={handleGenerateBible} disabled={loadingBible}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded transition flex justify-center gap-2"
                  >
                    {loadingBible ? <RefreshCcw className="animate-spin"/> : <Sparkles size={18}/>}
                    {loadingBible ? "Đang viết Bible..." : "Tạo Project Bible"}
                  </button>
               </div>
            </div>

            <div className="bg-[#161b26] border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col h-[300px]">
               <div className="flex justify-between items-center mb-3">
                  <h2 className="font-bold text-white border-l-4 border-purple-500 pl-3">2. Bible Result</h2>
                  <FileJson size={16} className="text-slate-500"/>
               </div>
               <div className="flex-1 bg-[#0f1219] rounded p-3 overflow-auto custom-scrollbar border border-slate-800 relative">
                  {projectBible ? (
                     <pre className="text-xs font-mono text-slate-400 whitespace-pre-wrap">{projectBible}</pre>
                  ) : (
                     <p className="text-xs text-center text-slate-600 mt-10">Bible JSON sẽ hiện ở đây...</p>
                  )}
               </div>
               <button 
                  onClick={handleGenerateScenes} disabled={!projectBible || loadingScenes}
                  className={`mt-4 w-full py-3 rounded font-bold transition flex justify-center gap-2 ${!projectBible ? 'bg-slate-800 text-slate-500' : 'bg-purple-600 hover:bg-purple-500 text-white'}`}
               >
                  {loadingScenes ? <RefreshCcw className="animate-spin"/> : <Clapperboard size={18}/>}
                  {loadingScenes ? "Đang tạo Scenes..." : "Tạo Scene Prompts"}
               </button>
            </div>
          </div>

          {/* CỘT PHẢI: GENERATED PROMPTS */}
          <div className="lg:col-span-8">
             <div className="bg-[#161b26] border border-slate-800 rounded-xl p-6 shadow-lg min-h-[600px]">
                <div className="flex justify-between items-center mb-6">
                   <div>
                      <h2 className="text-xl font-bold text-white flex items-center gap-2">
                         <Clapperboard className="text-green-500"/> Generated Prompts
                      </h2>
                      <p className="text-sm text-slate-500">Prompts chi tiết đầy đủ (Character + Setting + Action)</p>
                   </div>
                   {scenes.length > 0 && (
                      <button onClick={handleDownloadTxt} className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded flex items-center gap-2 text-sm font-bold transition">
                         <Download size={16}/> Tải file .TXT
                      </button>
                   )}
                </div>

                <div className="space-y-6">
                   {scenes.length === 0 && (
                      <div className="text-center py-20 opacity-30">
                         <Clapperboard size={80} className="mx-auto mb-4"/>
                         <p className="text-xl">Chưa có dữ liệu prompt</p>
                      </div>
                   )}

                   {scenes.map((scene, idx) => (
                      <div key={idx} className="bg-[#0f1219] border border-slate-700 rounded-lg overflow-hidden animate-fade-in-up">
                         
                         {/* HEADER SCENE + COPY BUTTON */}
                         <div className="bg-slate-800/50 p-3 flex justify-between items-center border-b border-slate-700">
                            <span className="font-bold text-white text-sm">
                               Scene {scene.scene_number} <span className="text-slate-400 font-normal ml-2">({scene.time_range})</span>
                            </span>
                            <button 
                               onClick={() => {
                                  // COPY FULL 1 DÒNG DÀI
                                  navigator.clipboard.writeText(getFullPrompt(scene)); 
                                  alert("Đã copy Prompt Gộp (Đầy đủ chi tiết)!");
                               }}
                               className="text-xs bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white px-3 py-1 rounded border border-blue-600/30 transition flex items-center gap-1"
                            >
                               <Copy size={12}/> Copy Full Prompt
                            </button>
                         </div>

                         {/* ACTION (Hiển thị tách biệt cho dễ đọc) */}
                         <div className="p-4 border-b border-slate-800">
                            <h4 className="text-xs font-bold text-blue-400 uppercase mb-2">Action (8s Movement)</h4>
                            <p className="text-sm text-slate-200 leading-relaxed font-medium">{scene.action_block}</p>
                         </div>

                         {/* ACCORDION CÁC THÀNH PHẦN KHÁC */}
                         <div className="divide-y divide-slate-800">
                            <details className="group">
                               <summary className="flex justify-between items-center p-3 cursor-pointer hover:bg-slate-800/30 transition list-none">
                                  <span className="text-xs font-bold text-slate-400 uppercase">Character & Setting Details</span>
                                  <ChevronDown size={14} className="text-slate-500 group-open:rotate-180 transition"/>
                               </summary>
                               <div className="px-4 pb-4 pt-0 text-sm text-slate-400 space-y-3">
                                  <div>
                                     <span className="text-slate-500 font-bold block text-xs uppercase mb-1">Character Description:</span> 
                                     {scene.character_block}
                                  </div>
                                  <div>
                                     <span className="text-slate-500 font-bold block text-xs uppercase mb-1">Setting Description:</span> 
                                     {scene.setting_block}
                                  </div>
                                  <div>
                                     <span className="text-slate-500 font-bold block text-xs uppercase mb-1">Style & Lighting:</span> 
                                     {scene.style_block}
                                  </div>
                               </div>
                            </details>
                         </div>

                      </div>
                   ))}
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}