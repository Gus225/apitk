import React, { useCallback } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

interface ImageUploaderProps {
  label: string;
  image: string | null;
  onImageChange: (base64: string | null) => void;
  id: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ label, image, onImageChange, id }) => {
  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        onImageChange(base64String);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageChange]);

  const clearImage = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onImageChange(null);
  }, [onImageChange]);

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">{label}</label>
      <div 
        className={`group relative w-full h-52 flex items-center justify-center rounded-2xl transition-all duration-300 ease-out overflow-hidden
          ${image 
            ? 'border-0 shadow-md shadow-slate-200' 
            : 'border-2 border-dashed border-slate-200 hover:border-tiktok-teal hover:bg-tiktok-teal/5 bg-slate-50/50'
          }`}
      >
        {image ? (
          <div className="relative w-full h-full bg-slate-100">
            <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-all duration-300 z-10" />
            <img 
              src={image} 
              alt="Preview" 
              className="w-full h-full object-contain p-2 transition-transform duration-500 group-hover:scale-105"
            />
            <button
              onClick={clearImage}
              className="absolute top-2 right-2 z-20 bg-white text-slate-900 p-2 rounded-lg shadow-lg hover:bg-red-50 hover:text-red-500 transition-all duration-300 transform scale-90 opacity-0 group-hover:opacity-100 group-hover:scale-100"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <label htmlFor={id} className="flex flex-col items-center justify-center w-full h-full cursor-pointer p-4">
            <div className="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:shadow-glow transition-all duration-500">
                <Upload className="w-4 h-4 text-slate-400 group-hover:text-tiktok-teal transition-colors" />
            </div>
            <p className="mb-1 text-xs font-bold text-slate-700 group-hover:text-tiktok-teal transition-colors">Clique para Enviar</p>
            <p className="text-[10px] text-slate-400 text-center max-w-[150px] leading-tight">
                JPG, PNG (Máx 5MB)
            </p>
            <input 
              id={id} 
              type="file" 
              className="hidden" 
              accept="image/*"
              onChange={handleFileChange}
            />
          </label>
        )}
      </div>
    </div>
  );
};

export default ImageUploader;