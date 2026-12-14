import React, { useRef, useState, useEffect } from 'react';
import { storage } from '../../services/storageService';
import { audio } from '../../services/audioService';
import { tts } from '../../services/ttsService';
import { NarratedHelpButton } from '../NarratedHelpButton';
import { CelebrationModal } from '../CelebrationModal';
import { GalleryItem } from '../../types';
import { Palette, Download, RotateCcw, Sparkles, Image, Check, Heart } from 'lucide-react';

interface ColoringTemplate {
  id: string;
  name: string;
  emoji: string;
  drawOutline: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
}

const COLOR_PALETTE = [
  { name: 'Vermelho Maçã', hex: '#ef4444' },
  { name: 'Laranja Cenoura', hex: '#f97316' },
  { name: 'Amarelo Banana', hex: '#eab308' },
  { name: 'Verde Brócolis', hex: '#22c55e' },
  { name: 'Verde Escuro', hex: '#15803d' },
  { name: 'Azul Céu', hex: '#0ea5e9' },
  { name: 'Roxo Uva', hex: '#a855f7' },
  { name: 'Rosa Morango', hex: '#ec4899' },
  { name: 'Marrom Terra', hex: '#854d0e' },
  { name: 'Branco / Borracha', hex: '#ffffff' },
];

export const ColoringGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeTemplateIdx, setActiveTemplateIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState('#ef4444');
  const [brushSize, setBrushSize] = useState(18);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [savedArtworkTitle, setSavedArtworkTitle] = useState('');
  const [activeTab, setActiveTab] = useState<'paint' | 'gallery'>('paint');

  const profile = storage.getActiveProfile();
  const gallery = profile.galleryArtwork || [];

  const templates: ColoringTemplate[] = [
    {
      id: 'apple',
      name: 'Maçã Feliz',
      emoji: '🍎',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Apple body
        ctx.beginPath();
        ctx.arc(w / 2 - 40, h / 2, 70, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(w / 2 + 40, h / 2, 70, 0, Math.PI * 2);
        ctx.stroke();

        // Stem & Leaf
        ctx.beginPath();
        ctx.moveTo(w / 2, h / 2 - 70);
        ctx.quadraticCurveTo(w / 2 + 10, h / 2 - 110, w / 2 + 25, h / 2 - 120);
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(w / 2 + 35, h / 2 - 100, 25, 12, Math.PI / 4, 0, Math.PI * 2);
        ctx.stroke();

        // Friendly eyes and smile
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 25, h / 2 - 10, 8, 0, Math.PI * 2);
        ctx.arc(w / 2 + 25, h / 2 - 10, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(w / 2, h / 2 + 15, 20, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'carrot',
      name: 'Cenoura Mágica',
      emoji: '🥕',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';

        // Carrot body (triangle shape with rounded top)
        ctx.beginPath();
        ctx.moveTo(w / 2 - 45, h / 2 - 60);
        ctx.quadraticCurveTo(w / 2, h / 2 - 75, w / 2 + 45, h / 2 - 60);
        ctx.quadraticCurveTo(w / 2 + 30, h / 2 + 30, w / 2, h / 2 + 110);
        ctx.quadraticCurveTo(w / 2 - 30, h / 2 + 30, w / 2 - 45, h / 2 - 60);
        ctx.stroke();

        // Leaves at top
        ctx.beginPath();
        ctx.moveTo(w / 2 - 15, h / 2 - 70);
        ctx.lineTo(w / 2 - 35, h / 2 - 115);
        ctx.moveTo(w / 2, h / 2 - 75);
        ctx.lineTo(w / 2, h / 2 - 125);
        ctx.moveTo(w / 2 + 15, h / 2 - 70);
        ctx.lineTo(w / 2 + 35, h / 2 - 115);
        ctx.stroke();

        // Face
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 15, h / 2 - 20, 6, 0, Math.PI * 2);
        ctx.arc(w / 2 + 15, h / 2 - 20, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 12, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'broccoli',
      name: 'Brócolis Sorridente',
      emoji: '🥦',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';

        // Stem
        ctx.beginPath();
        ctx.moveTo(w / 2 - 25, h / 2);
        ctx.lineTo(w / 2 - 30, h / 2 + 90);
        ctx.quadraticCurveTo(w / 2, h / 2 + 105, w / 2 + 30, h / 2 + 90);
        ctx.lineTo(w / 2 + 25, h / 2);
        ctx.stroke();

        // Fluffy tree crown
        const circles = [
          { x: w / 2 - 60, y: h / 2 - 20, r: 35 },
          { x: w / 2 - 70, y: h / 2 - 70, r: 40 },
          { x: w / 2 - 25, y: h / 2 - 100, r: 45 },
          { x: w / 2 + 35, y: h / 2 - 95, r: 40 },
          { x: w / 2 + 70, y: h / 2 - 60, r: 38 },
          { x: w / 2 + 55, y: h / 2 - 15, r: 35 }
        ];

        circles.forEach(c => {
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
          ctx.stroke();
        });

        // Face on stem
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 12, h / 2 + 35, 5, 0, Math.PI * 2);
        ctx.arc(w / 2 + 12, h / 2 + 35, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(w / 2, h / 2 + 50, 10, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'tooth',
      name: 'Dentinho Brilhante',
      emoji: '🦷',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w / 2 - 50, h / 2 - 40);
        ctx.quadraticCurveTo(w / 2 - 25, h / 2 - 70, w / 2, h / 2 - 50);
        ctx.quadraticCurveTo(w / 2 + 25, h / 2 - 70, w / 2 + 50, h / 2 - 40);
        ctx.quadraticCurveTo(w / 2 + 65, h / 2 + 20, w / 2 + 35, h / 2 + 90);
        ctx.quadraticCurveTo(w / 2 + 20, h / 2 + 105, w / 2 + 10, h / 2 + 70);
        ctx.quadraticCurveTo(w / 2, h / 2 + 50, w / 2 - 10, h / 2 + 70);
        ctx.quadraticCurveTo(w / 2 - 20, h / 2 + 105, w / 2 - 35, h / 2 + 90);
        ctx.quadraticCurveTo(w / 2 - 65, h / 2 + 20, w / 2 - 50, h / 2 - 40);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 18, h / 2 - 10, 6, 0, Math.PI * 2);
        ctx.arc(w / 2 + 18, h / 2 - 10, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(w / 2, h / 2 + 10, 16, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'banana',
      name: 'Bananinha Feliz',
      emoji: '🍌',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w / 2 - 80, h / 2 - 60);
        ctx.quadraticCurveTo(w / 2 + 70, h / 2 - 40, w / 2 + 90, h / 2 + 70);
        ctx.quadraticCurveTo(w / 2 + 20, h / 2 + 50, w / 2 - 80, h / 2 - 60);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 10, h / 2 - 15, 6, 0, Math.PI * 2);
        ctx.arc(w / 2 + 20, h / 2 - 5, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w / 2 + 5, h / 2 + 15, 14, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'strawberry',
      name: 'Moranguinho Doce',
      emoji: '🍓',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w / 2 - 60, h / 2 - 50);
        ctx.quadraticCurveTo(w / 2, h / 2 - 65, w / 2 + 60, h / 2 - 50);
        ctx.quadraticCurveTo(w / 2 + 50, h / 2 + 40, w / 2, h / 2 + 95);
        ctx.quadraticCurveTo(w / 2 - 50, h / 2 + 40, w / 2 - 60, h / 2 - 50);
        ctx.stroke();

        // Leaves
        ctx.beginPath();
        ctx.moveTo(w / 2 - 20, h / 2 - 65);
        ctx.lineTo(w / 2 - 40, h / 2 - 95);
        ctx.lineTo(w / 2, h / 2 - 70);
        ctx.lineTo(w / 2 + 40, h / 2 - 95);
        ctx.lineTo(w / 2 + 20, h / 2 - 65);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 18, h / 2 - 10, 6, 0, Math.PI * 2);
        ctx.arc(w / 2 + 18, h / 2 - 10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2 + 12, 14, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'water',
      name: 'Gotinha de Água',
      emoji: '💧',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w / 2, h / 2 - 110);
        ctx.quadraticCurveTo(w / 2 + 80, h / 2 + 10, w / 2, h / 2 + 95);
        ctx.quadraticCurveTo(w / 2 - 80, h / 2 + 10, w / 2, h / 2 - 110);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 20, h / 2 + 10, 6, 0, Math.PI * 2);
        ctx.arc(w / 2 + 20, h / 2 + 10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2 + 30, 16, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'heart',
      name: 'Coração Forte',
      emoji: '❤️',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w / 2, h / 2 + 85);
        ctx.bezierCurveTo(w / 2 - 120, h / 2 + 20, w / 2 - 110, h / 2 - 90, w / 2, h / 2 - 35);
        ctx.bezierCurveTo(w / 2 + 110, h / 2 - 90, w / 2 + 120, h / 2 + 20, w / 2, h / 2 + 85);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 25, h / 2, 6, 0, Math.PI * 2);
        ctx.arc(w / 2 + 25, h / 2, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2 + 20, 16, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'sun',
      name: 'Sol Radiante',
      emoji: '☀️',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 55, 0, Math.PI * 2);
        ctx.stroke();

        // Rays
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4;
          const x1 = w / 2 + Math.cos(angle) * 70;
          const y1 = h / 2 + Math.sin(angle) * 70;
          const x2 = w / 2 + Math.cos(angle) * 98;
          const y2 = h / 2 + Math.sin(angle) * 98;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 18, h / 2 - 10, 6, 0, Math.PI * 2);
        ctx.arc(w / 2 + 18, h / 2 - 10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2 + 10, 16, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'orange',
      name: 'Laranja Suculenta',
      emoji: '🍊',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 75, 0, Math.PI * 2);
        ctx.stroke();

        // Leaf
        ctx.beginPath();
        ctx.ellipse(w / 2 + 25, h / 2 - 85, 20, 10, -Math.PI / 4, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 20, h / 2 - 10, 6, 0, Math.PI * 2);
        ctx.arc(w / 2 + 20, h / 2 - 10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2 + 15, 18, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'watermelon',
      name: 'Fatia de Melancia',
      emoji: '🍉',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 85, 0, Math.PI);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 70, 0, Math.PI);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 25, h / 2 + 25, 4, 0, Math.PI * 2);
        ctx.arc(w / 2 + 25, h / 2 + 25, 4, 0, Math.PI * 2);
        ctx.arc(w / 2, h / 2 + 45, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    {
      id: 'flower',
      name: 'Florzinha do Bem',
      emoji: '🌷',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2 - 20, 30, 0, Math.PI * 2);
        ctx.stroke();

        // Stem
        ctx.beginPath();
        ctx.moveTo(w / 2, h / 2 + 10);
        ctx.lineTo(w / 2, h / 2 + 100);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 10, h / 2 - 25, 5, 0, Math.PI * 2);
        ctx.arc(w / 2 + 10, h / 2 - 25, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2 - 12, 10, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'soap',
      name: 'Sabonete Espumante',
      emoji: '🧼',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(w / 2 - 75, h / 2 - 45, 150, 90, 30);
        ctx.stroke();

        // Bubbles
        ctx.beginPath();
        ctx.arc(w / 2 - 40, h / 2 - 60, 15, 0, Math.PI * 2);
        ctx.arc(w / 2 + 30, h / 2 - 65, 20, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 20, h / 2 - 5, 5, 0, Math.PI * 2);
        ctx.arc(w / 2 + 20, h / 2 - 5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2 + 15, 12, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'pear',
      name: 'Pêra Suculenta',
      emoji: '🍐',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(w / 2 - 25, h / 2 - 60);
        ctx.quadraticCurveTo(w / 2, h / 2 - 75, w / 2 + 25, h / 2 - 60);
        ctx.bezierCurveTo(w / 2 + 30, h / 2 - 20, w / 2 + 75, h / 2 + 30, w / 2 + 55, h / 2 + 80);
        ctx.quadraticCurveTo(w / 2, h / 2 + 95, w / 2 - 55, h / 2 + 80);
        ctx.bezierCurveTo(w / 2 - 75, h / 2 + 30, w / 2 - 30, h / 2 - 20, w / 2 - 25, h / 2 - 60);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 18, h / 2 + 15, 5, 0, Math.PI * 2);
        ctx.arc(w / 2 + 18, h / 2 + 15, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2 + 35, 14, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'grapes',
      name: 'Cacho de Uva',
      emoji: '🍇',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        const grapePoints = [
          { x: w / 2 - 30, y: h / 2 - 40 },
          { x: w / 2, y: h / 2 - 45 },
          { x: w / 2 + 30, y: h / 2 - 40 },
          { x: w / 2 - 45, y: h / 2 - 10 },
          { x: w / 2 - 15, y: h / 2 - 10 },
          { x: w / 2 + 15, y: h / 2 - 10 },
          { x: w / 2 + 45, y: h / 2 - 10 },
          { x: w / 2 - 30, y: h / 2 + 20 },
          { x: w / 2, y: h / 2 + 20 },
          { x: w / 2 + 30, y: h / 2 + 20 },
          { x: w / 2 - 15, y: h / 2 + 50 },
          { x: w / 2 + 15, y: h / 2 + 50 },
          { x: w / 2, y: h / 2 + 75 },
        ];
        grapePoints.forEach(p => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
          ctx.stroke();
        });
      }
    },
    {
      id: 'stethoscope',
      name: 'Estetoscópio Amigo',
      emoji: '🩺',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2 + 50, 25, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(w / 2, h / 2 + 25);
        ctx.lineTo(w / 2, h / 2 - 30);
        ctx.quadraticCurveTo(w / 2 - 50, h / 2 - 70, w / 2 - 50, h / 2 - 100);
        ctx.moveTo(w / 2, h / 2 - 30);
        ctx.quadraticCurveTo(w / 2 + 50, h / 2 - 70, w / 2 + 50, h / 2 - 100);
        ctx.stroke();
      }
    },
    {
      id: 'bandage',
      name: 'Curativo Mágico',
      emoji: '🩹',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(w / 2 - 80, h / 2 - 35, 160, 70, 25);
        ctx.stroke();

        ctx.beginPath();
        ctx.rect(w / 2 - 25, h / 2 - 35, 50, 70);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 55, h / 2, 4, 0, Math.PI * 2);
        ctx.arc(w / 2 + 55, h / 2, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    {
      id: 'toothbrush',
      name: 'Escovinha de Dentes',
      emoji: '🪥',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(w / 2 - 20, h / 2 - 90, 40, 60, 10);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(w / 2, h / 2 - 30);
        ctx.lineTo(w / 2, h / 2 + 95);
        ctx.stroke();
      }
    },
    {
      id: 'star',
      name: 'Estrela da Saúde',
      emoji: '⭐',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath();
        const pts = 5;
        const outer = 80;
        const inner = 35;
        for (let i = 0; i < pts * 2; i++) {
          const r = i % 2 === 0 ? outer : inner;
          const a = (i * Math.PI) / pts - Math.PI / 2;
          const x = w / 2 + Math.cos(a) * r;
          const y = h / 2 + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
    },
    {
      id: 'cloud',
      name: 'Nuvem e Chuva Fresca',
      emoji: '🌧️',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(w / 2 - 40, h / 2 - 20, 30, 0, Math.PI * 2);
        ctx.arc(w / 2, h / 2 - 45, 40, 0, Math.PI * 2);
        ctx.arc(w / 2 + 40, h / 2 - 20, 30, 0, Math.PI * 2);
        ctx.stroke();

        // Drops
        ctx.beginPath();
        ctx.moveTo(w / 2 - 30, h / 2 + 30);
        ctx.lineTo(w / 2 - 35, h / 2 + 65);
        ctx.moveTo(w / 2, h / 2 + 35);
        ctx.lineTo(w / 2 - 5, h / 2 + 70);
        ctx.moveTo(w / 2 + 30, h / 2 + 30);
        ctx.lineTo(w / 2 + 25, h / 2 + 65);
        ctx.stroke();
      }
    },
    {
      id: 'castle',
      name: 'Castelo da Saúde Kids',
      emoji: '🏰',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.rect(w / 2 - 70, h / 2 - 20, 140, 100);
        ctx.rect(w / 2 - 85, h / 2 - 80, 40, 60);
        ctx.rect(w / 2 + 45, h / 2 - 80, 40, 60);
        ctx.arc(w / 2, h / 2 + 80, 25, Math.PI, 0);
        ctx.stroke();
      }
    },
    {
      id: 'cherry',
      name: 'Cerejinhas Doces',
      emoji: '🍒',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        // Two cherries
        ctx.beginPath();
        ctx.arc(w / 2 - 35, h / 2 + 25, 30, 0, Math.PI * 2);
        ctx.arc(w / 2 + 35, h / 2 + 25, 30, 0, Math.PI * 2);
        ctx.stroke();
        // Stems
        ctx.beginPath();
        ctx.moveTo(w / 2 - 35, h / 2 - 5);
        ctx.quadraticCurveTo(w / 2 - 10, h / 2 - 60, w / 2, h / 2 - 75);
        ctx.moveTo(w / 2 + 35, h / 2 - 5);
        ctx.quadraticCurveTo(w / 2 + 10, h / 2 - 60, w / 2, h / 2 - 75);
        ctx.stroke();
        // Small leaf
        ctx.beginPath();
        ctx.ellipse(w / 2 + 20, h / 2 - 70, 20, 10, Math.PI / 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    {
      id: 'cup_milk',
      name: 'Copo de Leite Gostoso',
      emoji: '🥛',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(w / 2 - 45, h / 2 - 60);
        ctx.lineTo(w / 2 - 35, h / 2 + 70);
        ctx.quadraticCurveTo(w / 2, h / 2 + 85, w / 2 + 35, h / 2 + 70);
        ctx.lineTo(w / 2 + 45, h / 2 - 60);
        ctx.quadraticCurveTo(w / 2, h / 2 - 70, w / 2 - 45, h / 2 - 60);
        ctx.stroke();
        // Friendly smile
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w / 2 - 15, h / 2, 5, 0, Math.PI * 2);
        ctx.arc(w / 2 + 15, h / 2, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2 + 18, 12, 0, Math.PI);
        ctx.stroke();
      }
    },
    {
      id: 'rainbow',
      name: 'Arco-Íris da Alegria',
      emoji: '🌈',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        for (let r = 85; r >= 45; r -= 14) {
          ctx.beginPath();
          ctx.arc(w / 2, h / 2 + 40, r, Math.PI, 0);
          ctx.stroke();
        }
        // Clouds at bottom ends
        ctx.beginPath();
        ctx.arc(w / 2 - 85, h / 2 + 45, 20, 0, Math.PI * 2);
        ctx.arc(w / 2 + 85, h / 2 + 45, 20, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    {
      id: 'trophy',
      name: 'Troféu Campeão da Saúde',
      emoji: '🏆',
      drawOutline: (ctx, w, h) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        // Cup body
        ctx.beginPath();
        ctx.moveTo(w / 2 - 45, h / 2 - 60);
        ctx.lineTo(w / 2 + 45, h / 2 - 60);
        ctx.lineTo(w / 2 + 35, h / 2);
        ctx.quadraticCurveTo(w / 2, h / 2 + 35, w / 2 - 35, h / 2);
        ctx.closePath();
        ctx.stroke();
        // Handles
        ctx.beginPath();
        ctx.arc(w / 2 - 50, h / 2 - 25, 18, Math.PI * 0.5, Math.PI * 1.5);
        ctx.arc(w / 2 + 50, h / 2 - 25, 18, Math.PI * 1.5, Math.PI * 0.5);
        ctx.stroke();
        // Stem & base
        ctx.beginPath();
        ctx.rect(w / 2 - 12, h / 2 + 25, 24, 25);
        ctx.rect(w / 2 - 40, h / 2 + 50, 80, 25);
        ctx.stroke();
      }
    }
  ];

  const currentTemplate = templates[activeTemplateIdx];

  useEffect(() => {
    initCanvas();
    tts.speak(`Pintura Saudável! Escolha as cores para pintar o ${currentTemplate.name}!`);
  }, [activeTemplateIdx]);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fill white
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw template outline
    currentTemplate.drawOutline(ctx, canvas.width, canvas.height);
  };

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDrawing(true);
    const coords = getCanvasCoords(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    audio.playBrushSwish();
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!isDrawing) return;
    const coords = getCanvasCoords(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = selectedColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleSaveToGallery = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const thumbnail = canvas.toDataURL('image/png');
    const newArt: GalleryItem = {
      id: 'art_' + Date.now(),
      title: `${currentTemplate.name} de ${profile.name}`,
      thumbnail,
      date: 'Hoje'
    };

    storage.saveGalleryArtwork(newArt);
    storage.recordActivityCompleted('coloring');
    setSavedArtworkTitle(newArt.title);
    setShowCelebration(true);
    tts.speak(`Que pintura linda! Sua obra ${newArt.title} foi guardada com carinho na sua galeria!`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg border-3 border-pink-300 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-3xl font-extrabold text-pink-950">
              Pintura Saudável 🎨
            </h2>
            <NarratedHelpButton
              title="Pintura Saudável"
              explanation="Escolha as cores mágicas da paleta e pinte as frutas e vegetais! Depois clique em Salvar Obra de Arte para guardar no seu perfil!"
            />
          </div>
          <p className="text-xs sm:text-sm font-semibold text-pink-700 mt-1">
            Pinte frutas, legumes e dentes para salvar na sua Galeria de Arte!
          </p>
        </div>

        {/* View mode toggle: Paint vs Gallery */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('paint')}
            className={`px-3.5 py-2 rounded-2xl font-bold text-xs flex items-center gap-1.5 transition ${
              activeTab === 'paint' ? 'bg-pink-500 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Palette size={16} />
            <span>Pintar</span>
          </button>
          <button
            onClick={() => setActiveTab('gallery')}
            className={`px-3.5 py-2 rounded-2xl font-bold text-xs flex items-center gap-1.5 transition ${
              activeTab === 'gallery' ? 'bg-pink-500 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Image size={16} />
            <span>Galeria ({gallery.length})</span>
          </button>
        </div>
      </div>

      {activeTab === 'paint' ? (
        <div className="space-y-4">
          {/* Template Selector bar */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {templates.map((tpl, i) => (
              <button
                key={tpl.id}
                onClick={() => setActiveTemplateIdx(i)}
                className={`px-3.5 py-2 rounded-2xl font-bold text-xs flex items-center gap-2 whitespace-nowrap transition shrink-0 ${
                  activeTemplateIdx === i
                    ? 'bg-pink-500 text-white shadow-md ring-2 ring-pink-200 scale-105'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-pink-50'
                }`}
              >
                <span className="text-lg">{tpl.emoji}</span>
                <span>{tpl.name}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-stretch">
            {/* Color Palette Box */}
            <div className="lg:col-span-1 bg-white rounded-3xl p-4 shadow-lg border-3 border-pink-200 flex flex-col justify-between gap-3">
              <div>
                <h4 className="text-xs uppercase tracking-wider font-extrabold text-slate-500 mb-2">
                  Paleta de Cores
                </h4>
                <div className="grid grid-cols-5 lg:grid-cols-2 gap-2">
                  {COLOR_PALETTE.map(c => (
                    <button
                      key={c.hex}
                      onClick={() => {
                        setSelectedColor(c.hex);
                        audio.playBubblePop();
                      }}
                      title={c.name}
                      className={`h-10 rounded-2xl border-2 flex items-center justify-center transition-all ${
                        selectedColor === c.hex
                          ? 'ring-4 ring-pink-300 scale-110 shadow-md border-white'
                          : 'border-slate-200 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    >
                      {selectedColor === c.hex && (
                        <Check size={16} className={c.hex === '#ffffff' ? 'text-slate-800' : 'text-white'} />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Brush Size Selector */}
              <div>
                <h4 className="text-xs uppercase tracking-wider font-extrabold text-slate-500 mb-2">
                  Espessura do Pincel
                </h4>
                <div className="flex gap-2">
                  {[
                    { label: 'Fino', size: 10 },
                    { label: 'Médio', size: 18 },
                    { label: 'Grosso', size: 30 }
                  ].map(b => (
                    <button
                      key={b.size}
                      onClick={() => setBrushSize(b.size)}
                      className={`flex-1 py-1.5 rounded-xl font-bold text-xs transition ${
                        brushSize === b.size
                          ? 'bg-pink-500 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  onClick={initCanvas}
                  className="py-2.5 px-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <RotateCcw size={15} />
                  <span>Limpar Pintura</span>
                </button>

                <button
                  onClick={handleSaveToGallery}
                  className="py-3 px-4 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition transform active:scale-95"
                >
                  <Sparkles size={16} />
                  <span>Salvar na Galeria ⭐</span>
                </button>
              </div>
            </div>

            {/* Coloring Canvas Stage */}
            <div className="lg:col-span-3 bg-gradient-to-br from-pink-50 to-rose-50 rounded-3xl p-4 sm:p-6 shadow-xl border-4 border-pink-300 flex flex-col items-center justify-center relative min-h-[380px]">
              <div className="relative w-full max-w-[340px] sm:max-w-[380px] aspect-square bg-white rounded-3xl border-4 border-pink-200 shadow-2xl overflow-hidden touch-none">
                <canvas
                  ref={canvasRef}
                  width={380}
                  height={380}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full h-full cursor-crosshair touch-none select-none"
                />
              </div>

              <p className="mt-3 text-xs font-bold text-pink-900 bg-white/80 py-1 px-4 rounded-full border border-pink-200">
                Passe o dedinho para colorir! Use a cor branca como borracha.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Art Gallery of Profile */
        <div className="bg-white rounded-3xl p-6 shadow-lg border-2 border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-black text-slate-800">
                Galeria de Arte de {profile.name} 🖼️
              </h3>
              <p className="text-xs text-slate-500">
                Obras de arte salvas pelo aluno!
              </p>
            </div>
            <button
              onClick={() => setActiveTab('paint')}
              className="py-2 px-4 rounded-2xl bg-pink-500 text-white font-bold text-xs"
            >
              Pintar Novo Desenho
            </button>
          </div>

          {gallery.length === 0 ? (
            <div className="p-8 text-center bg-pink-50/50 rounded-2xl border-2 border-dashed border-pink-200">
              <Palette size={40} className="mx-auto text-pink-400 mb-2" />
              <p className="text-sm font-bold text-pink-900">
                Ainda não há pinturas salvas nesta galeria!
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Pinte uma fruta ou vegetal e clique em "Salvar na Galeria".
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {gallery.map(art => (
                <div key={art.id} className="bg-slate-50 rounded-2xl p-3 border border-slate-200 shadow-xs">
                  <div className="aspect-square bg-white rounded-xl overflow-hidden mb-2 border border-slate-100 shadow-inner">
                    <img src={art.thumbnail} alt={art.title} className="w-full h-full object-contain" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 truncate">{art.title}</h4>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{art.date}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Celebration Modal */}
      <CelebrationModal
        isOpen={showCelebration}
        title="Obra de Arte Salva!"
        subtitle={`${savedArtworkTitle} foi adicionada à sua galeria de campeão!`}
        badgeEmoji="🎨"
        starsEarned={4}
        onPlayAgain={() => {
          setShowCelebration(false);
          initCanvas();
        }}
        onContinue={() => {
          setShowCelebration(false);
          setActiveTab('gallery');
        }}
      />
    </div>
  );
};
