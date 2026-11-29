import * as React from 'react';
import { Button, Input, Modal } from '@/components/ui';

export function DeleteProfileModal({
  open,
  onOpenChange,
  onConfirm,
  isHindi,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onConfirm: () => void;
  isHindi: boolean;
}): React.ReactElement {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={isHindi ? 'प्रोफ़ाइल हटाएँ?' : 'Delete household profile?'}
      description={
        isHindi
          ? 'यह सभी स्थानीय और सर्वर-सहेजे गए प्रोफ़ाइल डेटा को तुरंत हटा देगा।'
          : 'This permanently deletes your stored household profile and sensitivity settings.'
      }
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {isHindi ? 'रद्द करें' : 'Cancel'}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {isHindi ? 'स्थायी रूप से हटाएँ' : 'Delete permanently'}
          </Button>
        </>
      }
    >
      <p className="text-sm text-text-secondary">
        {isHindi
          ? 'हटाने के बाद आप कभी भी नया प्रोफ़ाइल बना सकते हैं।'
          : 'You can set up a fresh location and profile anytime.'}
      </p>
    </Modal>
  );
}

export function DeleteAccountModal({
  open,
  onOpenChange,
  password,
  errorMsg,
  onPasswordChange,
  onConfirm,
  isHindi,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  password: string;
  errorMsg: string | null;
  onPasswordChange: (v: string) => void;
  onConfirm: () => void;
  isHindi: boolean;
}): React.ReactElement {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={isHindi ? 'खाता स्थायी रूप से हटाएँ?' : 'Delete Firebase account?'}
      description={
        isHindi
          ? 'सुरक्षा के लिए अपना वर्तमान पासवर्ड दोबारा दर्ज करें।'
          : 'Re-enter your current password to confirm permanent deletion of your Auth, Firestore, and backend data.'
      }
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {isHindi ? 'रद्द करें' : 'Cancel'}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {isHindi ? 'स्थायी रूप से हटाएँ' : 'Delete account'}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Input
          label={isHindi ? 'वर्तमान पासवर्ड' : 'Current password'}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          error={errorMsg ?? undefined}
        />
      </div>
    </Modal>
  );
}
