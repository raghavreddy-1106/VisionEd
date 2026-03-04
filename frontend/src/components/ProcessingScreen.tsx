import React from 'react';
import { motion } from 'framer-motion';
import { Loader2, FileText, CheckCircle, Image as ImageIcon, Volume2 } from 'lucide-react';

export type ProcessingStatus = 'uploading' | 'extracting' | 'analyzing' | 'simplifying' | 'generating_audio' | 'done' | 'error';

interface ProcessingScreenProps {
    status: ProcessingStatus;
    filename: string;
    errorMessage?: string;
    originalText?: string;
    simplifiedText?: string;
    diagramInfo?: string;
}

const steps = [
    { id: 'extracting', label: 'Extracting Text & OCR', icon: FileText },
    { id: 'analyzing', label: 'Understanding Diagrams', icon: ImageIcon },
    { id: 'simplifying', label: 'Simplifying Content', icon: Loader2 },
    { id: 'generating_audio', label: 'Generating Natural Voice', icon: Volume2 },
];

const ProcessingScreen: React.FC<ProcessingScreenProps> = ({ status, filename, errorMessage, simplifiedText, diagramInfo }) => {
    const getStepStatus = (stepId: string) => {
        const stepOrder = ['uploading', 'extracting', 'analyzing', 'simplifying', 'generating_audio', 'done'];
        const currentIndex = stepOrder.indexOf(status);
        const stepIndex = stepOrder.indexOf(stepId);

        if (status === 'error') return 'waiting';
        if (currentIndex > stepIndex) return 'completed';
        if (currentIndex === stepIndex) return 'current';
        return 'waiting';
    };

    if (status === 'error') {
        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center w-full max-w-2xl p-8 bg-white border border-red-200 rounded-2xl shadow-sm">
                <div className="p-4 mb-4 text-red-600 bg-red-100 rounded-full">
                    <FileText className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Processing Failed</h2>
                <p className="text-red-500 text-center">{errorMessage || "An unknown error occurred during processing."}</p>
                <button onClick={() => window.location.reload()} className="mt-8 px-6 py-3 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-xl transition-colors">
                    Try Again
                </button>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col w-full max-w-3xl bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100"
        >
            <div className="bg-slate-50 border-b border-slate-100 p-6 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <FileText className="w-6 h-6 text-primary-500" />
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 line-clamp-1">{filename}</h3>
                        <p className="text-sm text-slate-500">Processing document...</p>
                    </div>
                </div>
                {status !== 'done' && <Loader2 className="w-6 h-6 text-primary-500 animate-spin" />}
                {status === 'done' && <CheckCircle className="w-6 h-6 text-green-500" />}
            </div>

            <div className="p-8">
                <div className="space-y-6">
                    {steps.map((step) => {
                        const stepStatus = getStepStatus(step.id);
                        const Icon = stepStatus === 'completed' ? CheckCircle : step.icon;

                        return (
                            <div key={step.id} className={`flex items-center space-x-4 transition-opacity duration-500 ${stepStatus === 'waiting' ? 'opacity-40' : 'opacity-100'}`}>
                                <div className={`p-3 rounded-xl ${stepStatus === 'completed' ? 'bg-green-100 text-green-600' :
                                    stepStatus === 'current' ? 'bg-primary-100 text-primary-600' :
                                        'bg-slate-100 text-slate-400'
                                    }`}>
                                    <Icon className={`w-6 h-6 ${stepStatus === 'current' && step.id !== 'generating_audio' ? 'animate-pulse' : ''} ${stepStatus === 'current' && step.id === 'simplifying' ? 'animate-spin' : ''}`} />
                                </div>
                                <div>
                                    <h4 className={`font-semibold ${stepStatus === 'current' ? 'text-primary-700' : 'text-slate-700'}`}>{step.label}</h4>
                                    <p className="text-sm text-slate-500">
                                        {stepStatus === 'completed' && "Completed successfully"}
                                        {stepStatus === 'current' && "Working on it..."}
                                        {stepStatus === 'waiting' && "Pending"}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Live Preview Section */}
                {status === 'done' && simplifiedText && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-10 p-6 bg-slate-50 rounded-2xl border border-slate-200">
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">AI Simplified Explanation</h4>
                        <div className="prose prose-slate max-w-none">
                            <p className="text-slate-800 text-lg leading-relaxed">{simplifiedText}</p>
                        </div>
                        {diagramInfo && (
                            <div className="mt-4 p-4 bg-indigo-50 text-indigo-800 rounded-xl border border-indigo-100">
                                <h5 className="font-semibold flex items-center mb-2"><ImageIcon className="w-4 h-4 mr-2" /> Diagram Analysis</h5>
                                <p>{diagramInfo}</p>
                            </div>
                        )}
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
};

export default ProcessingScreen;
