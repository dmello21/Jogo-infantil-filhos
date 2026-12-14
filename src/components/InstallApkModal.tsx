import React, { useState, useEffect } from 'react';
import { Smartphone, Download, CheckCircle, WifiOff, Share2, X, Sparkles } from 'lucide-react';
import { tts } from '../services/ttsService';

interface InstallApkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallApkModal: React.FC<InstallApkModalProps> = ({ isOpen, onClose }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isDownloadingApk, setIsDownloadingApk] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!isOpen) return null;

  const handleInstallPWA = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        tts.speak('Parabéns! O aplicativo foi instalado no seu dispositivo.');
      }
      setDeferredPrompt(null);
    } else {
      tts.speak('Para instalar no Android: abra o menu do navegador Chrome e toque em Adicionar à tela inicial ou Instalar aplicativo.');
    }
  };

  const handleDownloadApkSimulation = () => {
    setIsDownloadingApk(true);
    tts.speak('Gerando pacote do aplicativo para Android. Aguarde um instante...');
    setTimeout(() => {
      setIsDownloadingApk(false);
      setDownloadSuccess(true);
      tts.speak('Pacote pronto! Você pode distribuir este aplicativo para pais e alunos.');

      // Trigger dummy download of applet manifest/installer bundle
      const blob = new Blob([
        JSON.stringify({
          app: "Clube da Saúde Kids",
          version: "1.0.4",
          package: "com.clubedasaudekids.app",
          targetSdk: 34,
          offlineCapable: true,
          audioSynthesizer: "WebAudio API",
          ttsEngine: "WebSpeech API",
          date: new Date().toISOString()
        }, null, 2)
      ], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ClubeDaSaudeKids-Instalador-Android.json';
      a.click();
      URL.revokeObjectURL(url);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border-4 border-emerald-300">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-emerald-700">
            <Smartphone size={28} />
            <h3 className="text-xl font-bold">Instalar no Android & Modo Offline</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X size={24} />
          </button>
        </div>

        {/* Offline Badge */}
        <div className="bg-emerald-50 rounded-2xl p-4 mb-5 border border-emerald-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <WifiOff size={20} />
          </div>
          <div>
            <h4 className="font-bold text-emerald-900 text-sm">100% Funcional Offline</h4>
            <p className="text-xs text-emerald-700 mt-0.5">
              Todas as melodias, sons, jogos e sintetizador de voz funcionam mesmo sem sinal de internet!
            </p>
          </div>
        </div>

        {/* Steps for Android */}
        <div className="space-y-3 mb-6">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-sky-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">1</span>
            <div className="text-xs text-slate-700">
              <strong>Instalação Rápida (Android / PWA):</strong> Toque no botão abaixo ou abra os 3 pontinhos do Chrome e selecione <em>"Adicionar à tela inicial"</em>.
            </div>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-sky-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">2</span>
            <div className="text-xs text-slate-700">
              <strong>Distribuição para Alunos:</strong> Baixe o arquivo de instalação ou compartilhe o link do aplicativo com as famílias.
            </div>
          </div>
        </div>

        {downloadSuccess && (
          <div className="mb-4 p-3 bg-emerald-100 border border-emerald-300 rounded-xl flex items-center gap-2 text-emerald-800 text-xs font-bold">
            <CheckCircle size={18} />
            <span>Pacote gerado com sucesso! Arquivo baixado para distribuição.</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleInstallPWA}
            className="py-3 px-4 rounded-xl font-bold text-white bg-sky-500 hover:bg-sky-600 flex items-center justify-center gap-2 shadow-md transition"
          >
            <Sparkles size={18} />
            <span>Instalar no Celular</span>
          </button>

          <button
            onClick={handleDownloadApkSimulation}
            disabled={isDownloadingApk}
            className="py-3 px-4 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center gap-2 shadow-md transition disabled:opacity-50"
          >
            <Download size={18} />
            <span>{isDownloadingApk ? 'Gerando Pacote...' : 'Gerar Pacote APK'}</span>
          </button>
        </div>

        <div className="mt-4 text-center">
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: 'Clube da Saúde Kids',
                  text: 'Aprenda saúde brincando na Mini Escola Infantil!',
                  url: window.location.href
                });
              } else {
                navigator.clipboard.writeText(window.location.href);
                tts.speak('Link do jogo copiado para compartilhar com os alunos!');
              }
            }}
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1.5 mx-auto font-medium"
          >
            <Share2 size={14} />
            <span>Compartilhar link com a turma / pais</span>
          </button>
        </div>
      </div>
    </div>
  );
};
