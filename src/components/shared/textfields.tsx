import React, { useState } from 'react';

interface TextFieldProps {
    label?: string;
    onChange: (value: string) => void;
    error?: string;
}

export const TextField: React.FC<TextFieldProps> = ({ label, onChange, error }) => {
    const [unexpectedError, setUnexpectedError] = useState<string | null>(null);

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        try {
            setUnexpectedError(null);
            onChange(e.target.value);
        } catch (err) {
            setUnexpectedError("Something went wrong...");
            console.error("TextField error:", err);
        }
    };

    return (
        <div className="flex flex-col gap-2 w-[375px]">
            {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
        
            <textarea
                onChange={handleInput}
                className={`w-full p-4 border rounded-lg focus:outline-none text-sm text-gray-600 bg-white resize-none h-[163px] transition-colors ${
                    error || unexpectedError ? 'border-red-500' : 'border-gray-300 focus:border-blue-400'
                }`}
                placeholder="Your text goes here"
            />

            {(error || unexpectedError) && (
                <p className="text-xs text-red-500 mt-1">{error || unexpectedError}</p>
            )}
        </div>
    );
};