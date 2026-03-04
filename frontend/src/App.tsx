import { useState } from 'react';
import axios from 'axios';
import { BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import UploadPage from './components/UploadPage';
import ProcessingScreen, { type ProcessingStatus } from './components/ProcessingScreen';
import AudioPlayer from './components/AudioPlayer';

const API_BASE = "http://127.0.0.1:8000";

function App() {
  const [stage, setStage] = useState<'upload' | 'processing'>('upload');

  const [status, setStatus] = useState<ProcessingStatus>('uploading');
  const [errorMsg, setErrorMsg] = useState('');

  const [filename, setFilename] = useState('');
  const [originalText, setOriginalText] = useState('');
  const [simplifiedText, setSimplifiedText] = useState('');
  const [diagramInfo, setDiagramInfo] = useState('');
  const [audioUrl, setAudioUrl] = useState('');

  const handleUpload = async (file: File, mode: 'pdf' | 'classroom') => {
    setStage('processing');
    setFilename(file.name);
    setErrorMsg('');
    setStatus('uploading');

    try {
      let extText = "";
      let dInfo = "";
      let textToSpeak = "";

      const formData = new FormData();
      formData.append("file", file);

      if (mode === 'classroom') {
        setStatus('extracting');
        // Use classroom-mode endpoint
        const res = await axios.post(`${API_BASE}/classroom-mode`, formData);
        extText = res.data.original_text;
        setOriginalText(extText);

        setStatus('simplifying');
        const simplified = res.data.simplified_text;
        setSimplifiedText(simplified);
        textToSpeak = simplified;

      } else {
        // Step 1: Upload File
        const uploadRes = await axios.post(`${API_BASE}/upload-pdf`, formData);
        const serverFilePath = uploadRes.data.filepath;

        // Step 2: Extract Text
        setStatus('extracting');
        const processRes = await axios.post(`${API_BASE}/process-document`, { filepath: serverFilePath });
        extText = processRes.data.extracted_text;
        dInfo = processRes.data.diagram_description;
        setOriginalText(extText);
        setDiagramInfo(dInfo);

        if (!extText?.trim() && !dInfo?.trim()) {
          throw new Error("No text or diagrams found in the document.");
        }

        // Step 3: Simplify Content
        setStatus('simplifying');
        // Combine text and diagram info for simplification if available
        const combinedText = `Document Text: ${extText || ''}\nDiagram Analysis: ${dInfo || ''}`;
        const summaryRes = await axios.post(`${API_BASE}/generate-explanation`, { text: combinedText });
        setSimplifiedText(summaryRes.data.simplified_text);
        textToSpeak = summaryRes.data.simplified_text;
      }

      // Step 4: Generate Audio
      setStatus('generating_audio');
      textToSpeak = textToSpeak || "No readable content was extracted.";
      const audioRes = await axios.post(`${API_BASE}/generate-audio`, { text: textToSpeak, language: "en" });

      setAudioUrl(audioRes.data.audio_url);
      setStatus('done');

    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMsg(err.response?.data?.detail || err.message || "An unexpected error occurred.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col pt-12 pb-32 px-4 selection:bg-primary-200">
      <nav className="fixed top-0 inset-x-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 z-40 flex items-center px-6">
        <div className="flex items-center space-x-2 w-full max-w-7xl mx-auto">
          <div className="bg-primary-600 p-1.5 rounded-lg text-white shadow-sm">
            <BookOpen className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800">VisionEd<span className="text-primary-600">+</span></span>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center mt-12 w-full max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {stage === 'upload' && (
            <motion.div key="upload" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="w-full">
              <UploadPage onUpload={handleUpload} />
            </motion.div>
          )}

          {stage === 'processing' && (
            <motion.div key="processing" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="w-full flex justify-center mt-8">
              <ProcessingScreen
                status={status}
                filename={filename}
                errorMessage={errorMsg}
                originalText={originalText}
                simplifiedText={simplifiedText}
                diagramInfo={diagramInfo}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Audio Player */}
      {status === 'done' && audioUrl && (
        <AudioPlayer audioUrl={audioUrl} title={`Explanation: ${filename}`} />
      )}
    </div>
  );
}

export default App;
