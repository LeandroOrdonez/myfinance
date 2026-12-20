import React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import clsx from 'clsx';
import { usePrivacyMode } from '../../contexts/PrivacyContext';

export const PrivacyToggle: React.FC = () => {
  const { privacyMode, togglePrivacyMode } = usePrivacyMode();

  return (
    <button
      onClick={togglePrivacyMode}
      aria-pressed={privacyMode}
      aria-label="Hide amounts"
      data-tip={privacyMode ? 'Show amounts' : 'Hide amounts'}
      className={clsx('icon-button privacy-control', privacyMode && 'icon-button--pressed')}
    >
      {privacyMode
        ? <EyeOff className="w-5 h-5" />
        : <Eye className="w-5 h-5" />
      }
      <span className="hidden xl:inline">{privacyMode ? 'Amounts hidden' : 'Amounts visible'}</span>
    </button>
  );
};
