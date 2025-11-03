import React from 'react';
import AnimatedAvatarSmile from './icons/AnimatedAvatarSmile';
import AnimatedAvatarLaugh from './icons/AnimatedAvatarLaugh';
import AnimatedAvatarCool from './icons/AnimatedAvatarCool';
import AnimatedAvatarCap from './icons/AnimatedAvatarCap';


interface AvatarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAvatar: (avatarId: string) => void;
  onFileUpload: () => void;
  currentAvatar: string | null;
}

const avatars = [
  { id: 'animated_smile', Component: AnimatedAvatarSmile },
  { id: 'animated_laugh', Component: AnimatedAvatarLaugh },
  { id: 'animated_cool', Component: AnimatedAvatarCool },
  { id: 'animated_cap', Component: AnimatedAvatarCap },
];

const AvatarModal: React.FC<AvatarModalProps> = ({ isOpen, onClose, onSelectAvatar, onFileUpload, currentAvatar }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6 m-4" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-xl font-bold text-gray-800">Elige tu Avatar</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div>
          <div className="grid grid-cols-4 gap-4 mb-6">
            {avatars.map(({ id, Component }) => (
              <button
                key={id}
                onClick={() => onSelectAvatar(id)}
                className={`p-2 rounded-full transition-all duration-200 focus:outline-none ${currentAvatar === id ? 'bg-blue-200 ring-2 ring-blue-500' : 'bg-gray-100 hover:bg-gray-200'}`}
              >
                <Component className="w-full h-full" />
              </button>
            ))}
          </div>
        </div>
        
        <div className="border-t pt-4">
            <button onClick={onFileUpload} className="w-full bg-blue-600 text-white py-2.5 px-4 rounded-md hover:bg-blue-700 transition font-semibold terminal-button">
              Subir desde mi dispositivo
            </button>
        </div>
      </div>
    </div>
  );
};

export default AvatarModal;