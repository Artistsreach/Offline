import React from 'react';
import type { ProgressUpdate } from '../types';
import { ModelStatus } from '../types';
import { SpinnerIcon, CheckCircleIcon, ExclamationCircleIcon, CpuChipIcon } from './Icons';

interface StatusCardProps {
  status: ModelStatus;
  progress: ProgressUpdate | null;
  backend: string | null;
}

const StatusCard: React.FC<StatusCardProps> = ({ status, progress, backend }) => {
  const getStatusContent = () => {
    switch (status) {
      case ModelStatus.LOADING:
        return (
          <>
            <SpinnerIcon className="w-8 h-8 text-sky-400" />
            <div className="ml-4 flex-1">
              <p className="font-semibold text-sky-300">Loading Model...</p>
              {progress && progress.status === 'progress' && (
                <div>
                    <p className="text-xs text-slate-400 truncate max-w-xs">{progress.file}</p>
                    <div className="w-full bg-slate-700 rounded-full h-2.5 mt-1">
                        <div className="bg-sky-500 h-2.5 rounded-full" style={{ width: `${progress.progress}%` }}></div>
                    </div>
                </div>
              )}
               {progress && progress.status !== 'progress' && <p className="text-xs text-slate-400 capitalize">{progress.status}...</p>}
            </div>
          </>
        );
      case ModelStatus.READY:
        return (
          <>
            <CheckCircleIcon className="w-8 h-8 text-green-400" />
            <div className="ml-4 flex-1">
              <p className="font-semibold text-green-300">Model Ready</p>
              <p className="text-xs text-slate-400 flex items-center">
                <CpuChipIcon className="w-3 h-3 mr-1" />
                Backend: <span className="font-mono ml-1 px-1.5 py-0.5 bg-slate-700 rounded">{backend || 'N/A'}</span>
              </p>
            </div>
          </>
        );
      case ModelStatus.GENERATING:
        return (
          <>
            <SpinnerIcon className="w-8 h-8 text-amber-400" />
            <div className="ml-4">
              <p className="font-semibold text-amber-300">Generating response...</p>
              <p className="text-xs text-slate-400">Please wait while the model thinks.</p>
            </div>
          </>
        );
      case ModelStatus.ERROR:
        return (
          <>
            <ExclamationCircleIcon className="w-8 h-8 text-red-400" />
            <div className="ml-4">
              <p className="font-semibold text-red-300">Error</p>
              <p className="text-xs text-slate-400">Failed to load the model. Check console.</p>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  if (status === ModelStatus.IDLE) return null;

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 flex items-center shadow-lg w-full max-w-md">
      {getStatusContent()}
    </div>
  );
};

export default StatusCard;