import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { APi } from '../api/loginApi';

export const useChangePassword = () => {
  const authContext = useContext(AuthContext);
  const [step, setStep] = useState<'request-code' | 'verify-code' | 'change-password'>('request-code');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState(authContext?.email || '');

  const requestCode = async () => {
    if (!email.trim()) {
      setError('Por favor ingresa un correo válido');
      return false;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await APi.post(
        'https://web-nebula.utvt.cloud/api/enviar-codigo',
        { correo_usuario: email }
      );

      if (response.status.toString().startsWith('2')) {
        setSuccess('Se envió un código a tu correo');
        setStep('verify-code');
        return true;
      } else {
        setError('Error al enviar el código');
        return false;
      }
    } catch (err: any) {
      console.error('Error al solicitar código:', err);
      setError(err.message || 'Error al enviar el código');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    if (!code.trim()) {
      setError('Por favor ingresa el código');
      return false;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Aquí puedes agregar validación adicional del lado del cliente si es necesario
      // Por ahora solo validamos que el código tenga contenido
      setSuccess('Código verificado correctamente');
      setStep('change-password');
      return true;
    } catch (err: any) {
      console.error('Error al verificar código:', err);
      setError('Código inválido');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async () => {
    if (!newPassword.trim()) {
      setError('Por favor ingresa la nueva contraseña');
      return false;
    }

    if (newPassword.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return false;
    }

    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return false;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        codigo: code,
        correo_usuario: email,
        contrasena_nueva: newPassword,
      };
      console.log('Enviando payload:', payload);

      const response = await APi.post(
        'https://web-nebula.utvt.cloud/api/resetear-contrasena',
        payload
      );

      console.log('Respuesta:', response);

      if (response.status.toString().startsWith('2')) {
        setSuccess('✓ Contraseña cambiada exitosamente');
        setTimeout(() => {
          resetForm();
        }, 2000);
        return true;
      } else {
        setError('Error al cambiar la contraseña');
        return false;
      }
    } catch (err: any) {
      console.error('Error al cambiar contraseña:', err);
      setError(err.message || 'Error al cambiar la contraseña');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep('request-code');
    setCode('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
  };

  return {
    step,
    setStep,
    loading,
    error,
    success,
    code,
    setCode,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    email,
    setEmail,
    requestCode,
    verifyCode,
    changePassword,
    resetForm,
  };
};
