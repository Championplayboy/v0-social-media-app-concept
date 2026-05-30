'use client';

import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploadSuccess?: (url: string, type: 'image' | 'video') => void;
}

export function UploadModal({ open, onOpenChange, onUploadSuccess }: UploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const isImage = selectedFile.type.startsWith('image/');
    const isVideo = selectedFile.type.startsWith('video/');

    if (!isImage && !isVideo) {
      setError('Please select an image or video file.');
      return;
    }

    setFile(selectedFile);
    setError(null);
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (!dropped) return;
    const isImage = dropped.type.startsWith('image/');
    const isVideo = dropped.type.startsWith('video/');
    if (!isImage && !isVideo) {
      setError('Please drop an image or video file.');
      return;
    }
    setFile(dropped);
    setError(null);
    setPreview(URL.createObjectURL(dropped));
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleAdd = () => {
    if (!file || !preview) {
      setError('Please select a file first.');
      return;
    }
    const type = file.type.startsWith('video/') ? 'video' : 'image';
    onUploadSuccess?.(preview, type);
    handleClose();
  };

  const handleClose = () => {
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setError(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-md bg-zinc-900 border-zinc-700 text-white">
        <DialogHeader>
          <DialogTitle className="text-white">Add to Championbandwagon</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Drop Zone */}
          <div
            className="border-2 border-dashed border-zinc-600 rounded-xl p-8 text-center cursor-pointer hover:border-blue-500 transition-colors"
            onClick={() => inputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <svg className="w-12 h-12 mx-auto mb-3 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="font-semibold text-zinc-300">Tap or drag to select</p>
            <p className="text-sm text-zinc-500 mt-1">Photos or videos</p>
          </div>

          {/* Preview */}
          {preview && file && (
            <div className="relative w-full bg-black rounded-xl overflow-hidden">
              {file.type.startsWith('image/') ? (
                <img src={preview} alt="Preview" className="w-full max-h-64 object-contain" />
              ) : (
                <video src={preview} className="w-full max-h-64 object-contain" controls />
              )}
            </div>
          )}

          {/* File info */}
          {file && (
            <p className="text-xs text-zinc-400">
              {file.name} &mdash; {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-900/40 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleClose} className="flex-1 border-zinc-600 text-zinc-300 hover:bg-zinc-800">
              Cancel
            </Button>
            <Button
              onClick={handleAdd}
              disabled={!file}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-40"
            >
              Add to Feed
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
