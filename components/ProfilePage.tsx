import React, { useState, useEffect, useRef, FormEvent, ChangeEvent } from 'react';
import AvatarModal from './AvatarModal';
import AnimatedAvatarSmile from './icons/AnimatedAvatarSmile';
import AnimatedAvatarLaugh from './icons/AnimatedAvatarLaugh';
import AnimatedAvatarCool from './icons/AnimatedAvatarCool';
import AnimatedAvatarCap from './icons/AnimatedAvatarCap';
import DefaultAvatar from './icons/DefaultAvatar';

interface ProfilePageProps {
  username: string;
  onLogout: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ username, onLogout }) => {
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const getUserData = () => {
    const users = JSON.parse(localStorage.getItem('quiniela_users') || '[]');
    return users.find((user: any) => user.username.toLowerCase() === username.toLowerCase());
  };

  useEffect(() => {
    const user = getUserData();
    if (user && user.profilePicture) {
      setProfilePicture(user.profilePicture);
    }
  }, [username]);

  const updateUserData = (updates: any) => {
    let users = JSON.parse(localStorage.getItem('quiniela_users') || '[]');
    users = users.map((user: any) => 
      user.username.toLowerCase() === username.toLowerCase() ? { ...user, ...updates } : user
    );
    localStorage.setItem('quiniela_users', JSON.stringify(users));
  };
  
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setProfilePicture(base64String);
        updateUserData({ profilePicture: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePasswordChange = (e: FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    const user = getUserData();
    if (!user || user.password !== currentPassword) {
      setPasswordError('La contraseña actual es incorrecta.');
      return;
    }
    if (newPassword.length < 4) {
      setPasswordError('La nueva contraseña debe tener al menos 4 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Las nuevas contraseñas no coinciden.');
      return;
    }
    
    updateUserData({ password: newPassword });
    setPasswordSuccess('¡Contraseña actualizada con éxito!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };
  
  const handleAvatarSelect = (avatarId: string) => {
    setProfilePicture(avatarId);
    updateUserData({ profilePicture: avatarId });
    setIsAvatarModalOpen(false);
  };

  const handleFileUploadClick = () => {
      setIsAvatarModalOpen(false);
      setTimeout(() => {
          fileInputRef.current?.click();
      }, 100);
  };

  const renderProfileImage = () => {
    const largeIconProps = { className: "w-32 h-32 rounded-full object-cover border-4 border-gray-200" };
    if (profilePicture && profilePicture.startsWith('data:image')) {
        return <img src={profilePicture} alt="Foto de perfil" className="w-32 h-32 rounded-full object-cover border-4 border-gray-200" />;
    }
    switch (profilePicture) {
        case 'animated_smile':
            return <AnimatedAvatarSmile {...largeIconProps} />;
        case 'animated_laugh':
            return <AnimatedAvatarLaugh {...largeIconProps} />;
        case 'animated_cool':
            return <AnimatedAvatarCool {...largeIconProps} />;
        case 'animated_cap':
            return <AnimatedAvatarCap {...largeIconProps} />;
        default:
            return <DefaultAvatar {...largeIconProps} />;
    }
  };


  return (
    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200 max-w-2xl mx-auto">
      <AvatarModal
          isOpen={isAvatarModalOpen}
          onClose={() => setIsAvatarModalOpen(false)}
          onSelectAvatar={handleAvatarSelect}
          onFileUpload={handleFileUploadClick}
          currentAvatar={profilePicture}
      />
      <h2 className="text-xl font-bold text-blue-600 border-b border-gray-300 pb-2 mb-4">MI PERFIL</h2>

      <div className="flex flex-col items-center gap-4 mb-6">
        <div className="relative">
          {renderProfileImage()}
          <button
            onClick={() => setIsAvatarModalOpen(true)}
            className="absolute bottom-0 right-0 bg-blue-600 text-white rounded-full p-2 hover:bg-blue-700 transition"
            aria-label="Cambiar foto de perfil"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
          />
        </div>
        <h3 className="text-2xl font-bold text-gray-800">{username}</h3>
      </div>
      
      <div className="mb-8">
        <h3 className="font-bold text-lg text-gray-700 mb-2">Cambiar Contraseña</h3>
        <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
                <label className="text-sm font-medium text-gray-500">Contraseña Actual</label>
                <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required className="mt-1 w-full p-2 border rounded-md terminal-input focus:terminal-input-active"/>
            </div>
            <div>
                <label className="text-sm font-medium text-gray-500">Nueva Contraseña</label>
                <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required className="mt-1 w-full p-2 border rounded-md terminal-input focus:terminal-input-active"/>
            </div>
            <div>
                <label className="text-sm font-medium text-gray-500">Confirmar Nueva Contraseña</label>
                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="mt-1 w-full p-2 border rounded-md terminal-input focus:terminal-input-active"/>
            </div>
            {passwordError && <p className="text-red-500 text-sm">{passwordError}</p>}
            {passwordSuccess && <p className="text-green-500 text-sm">{passwordSuccess}</p>}
            <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition font-semibold terminal-button">Actualizar Contraseña</button>
        </form>
      </div>

      <div>
        <button
            onClick={onLogout}
            className="w-full bg-red-600 text-white py-2 rounded-md hover:bg-red-700 transition font-bold terminal-button"
        >
            Cerrar Sesión
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;