import React, { useState, useRef, useCallback } from 'react';
import { UploadCloud, Camera, Image as ImageIcon, X, Circle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Webcam from 'react-webcam';

interface UploadPageProps {
    onUpload: (file: File, mode: 'pdf' | 'classroom') => void;
}

const UploadPage: React.FC<UploadPageProps> = ({ onUpload }) => {
    const [dragActive, setDragActive] = useState(false);
    const [showWebcam, setShowWebcam] = useState(false);
    const webcamRef = useRef<Webcam>(null);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            const isImage = file.type.startsWith('image/');
            handleFileSelected(file, isImage ? 'classroom' : 'pdf');
        }
    };

    const handleFileSelected = (file: File, mode: 'pdf' | 'classroom') => {
        onUpload(file, mode);
    };

    const capturePhoto = useCallback(() => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (imageSrc) {
            // Convert base64 to File
            const arr = imageSrc.split(',');
            const mimeMatch = arr[0].match(/:(.*?);/);
            if (!mimeMatch) return;
            const mime = mimeMatch[1];
            const bstr = atob(arr[1]);
            let n = bstr.length;
            const u8arr = new Uint8Array(n);
            while (n--) {
                u8arr[n] = bstr.charCodeAt(n);
            }
            const file = new File([u8arr], "camera_capture.jpg", { type: mime });
            onUpload(file, 'classroom');
            setShowWebcam(false);
        }
    }, [webcamRef, onUpload]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto space-y-8"
        >
            <div className="text-center space-y-4">
                <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                    Welcome to <span className="text-primary-600 bg-clip-text text-transparent bg-gradient-to-r from-primary-500 to-indigo-600">VisionEd+</span>
                </h1>
                <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                    Upload any educational PDF, a photo of notes, or capture your classroom board to get a natural audio explanation.
                </p>
            </div>

            <AnimatePresence mode="wait">
                {showWebcam ? (
                    <motion.div
                        key="webcam-view"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="w-full max-w-2xl bg-black rounded-3xl overflow-hidden shadow-2xl relative flex flex-col items-center justify-center p-4"
                    >
                        <button
                            onClick={() => setShowWebcam(false)}
                            className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>

                        <div className="relative w-full rounded-2xl overflow-hidden aspect-video bg-slate-900">
                            <Webcam
                                audio={false}
                                ref={webcamRef}
                                screenshotFormat="image/jpeg"
                                className="w-full h-full object-cover"
                                videoConstraints={{ facingMode: "environment" }}
                            />
                        </div>

                        <div className="mt-8 mb-4">
                            <button
                                onClick={capturePhoto}
                                className="flex items-center justify-center w-16 h-16 bg-white rounded-full hover:scale-105 active:scale-95 transition-all outline outline-4 outline-offset-4 outline-white/30"
                            >
                                <div className="w-14 h-14 rounded-full border-2 border-black/10 flex items-center justify-center">
                                    <Circle className="w-8 h-8 text-black/20" />
                                </div>
                            </button>
                            <p className="text-white/70 text-sm mt-4 font-medium tracking-wide">Take Photo</p>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="upload-options"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-8"
                    >
                        {/* PDF Upload Card */}
                        <div
                            className={`relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-2xl transition-all duration-300 ${dragActive ? 'border-primary-500 bg-primary-50 scale-[1.02]' : 'border-slate-300 bg-white hover:border-primary-400 hover:shadow-lg hover:-translate-y-1'}`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            <input
                                type="file"
                                accept=".pdf"
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                        handleFileSelected(e.target.files[0], 'pdf');
                                    }
                                }}
                                aria-label="Upload PDF"
                            />
                            <div className="flex flex-col items-center space-y-4 pointer-events-none text-center">
                                <div className="p-4 bg-primary-100 rounded-full text-primary-600">
                                    <UploadCloud className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800">Upload PDF</h3>
                                    <p className="text-xs text-slate-500 mt-2">Textbooks & long documents.</p>
                                </div>
                            </div>
                        </div>

                        {/* Image Upload Card */}
                        <div className="relative flex flex-col items-center justify-center p-8 border-2 border-solid border-slate-200 rounded-2xl bg-white transition-all duration-300 hover:border-indigo-400 hover:shadow-lg hover:-translate-y-1">
                            <input
                                type="file"
                                accept="image/*"
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                        handleFileSelected(e.target.files[0], 'classroom');
                                    }
                                }}
                                aria-label="Upload Image"
                            />
                            <div className="flex flex-col items-center space-y-4 pointer-events-none text-center relative z-0">
                                <div className="p-4 bg-purple-100 rounded-full text-purple-600">
                                    <ImageIcon className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800">Upload Image</h3>
                                    <p className="text-xs text-slate-500 mt-2">Scanned notes & diagrams.</p>
                                </div>
                            </div>
                        </div>

                        {/* Capture Camera Card */}
                        <div
                            className="relative flex flex-col items-center justify-center p-8 border-2 border-solid border-slate-200 rounded-2xl bg-white transition-all duration-300 hover:border-rose-400 hover:shadow-lg hover:-translate-y-1 cursor-pointer"
                            onClick={() => setShowWebcam(true)}
                        >
                            <div className="flex flex-col items-center space-y-4 pointer-events-none text-center">
                                <div className="p-4 bg-rose-100 rounded-full text-rose-600">
                                    <Camera className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800">Live Camera</h3>
                                    <p className="text-xs text-slate-500 mt-2">Capture classroom boards directly.</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default UploadPage;
