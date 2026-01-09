import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer }) => {
    // Prevent body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 ">
            {/* Overlay */}
            <div 
                className="absolute inset-0 bg-[rgba(5,32,58,0.9)] backdrop-blur-xl"
                onClick={onClose}
            />
            
            {/* Modal Content */}
            <div className="relative bg-background-light border border-white/10 rounded-[24px] w-full max-w-lg shadow-[0_20px_60px_rgba(0,0,0,0.5)]  max-h-[90vh] flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-white/5 flex-shrink-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent">
                    <h3 className="text-xl font-bold text-white font-heading uppercase tracking-[0.15em]">{title}</h3>
                    <button 
                        onClick={onClose} 
                        className="w-10 h-10 flex items-center justify-center text-muted-light hover:text-white transition-all rounded-full bg-white/5 hover:bg-white/10 active:scale-90 border border-white/10 hover:border-accent/30 hover:shadow-[0_0_20px_rgba(93,200,239,0.2)]"
                    >
                        <X size={20} />
                    </button>
                </div>
                
                {/* Body */}
                <div className="p-6 overflow-y-auto flex-1">
                    {children}
                </div>
                
                {/* Footer */}
                {footer && (
                    <div className="p-6 border-t border-white/5 flex flex-col sm:flex-row justify-end gap-3 bg-black/20 flex-shrink-0">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
};
