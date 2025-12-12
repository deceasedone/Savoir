import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { Sparkles, ArrowRight, Layers } from 'lucide-react';
import type { Theme } from '../types';
import { Button } from '@/components/ui/stateful-button';

interface LandingProps {
  onEnter: () => void;
  theme: Theme;
}

const Landing: React.FC<LandingProps> = ({ onEnter, theme }) => {
  const isTropical = theme === 'tropical';

  // Floating card variants
  const floatingCard: Variants = {
    animate: {
      y: [0, -20, 0],
      rotate: [0, 5, -5, 0],
      transition: {
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden transition-colors duration-500">
      {/* Background Gradients */}
      <div className={`absolute top-0 left-0 w-full h-full opacity-20 bg-gradient-to-br ${isTropical ? 'from-[#FCA47C] via-[#23CED9] to-[#097C87]' : 'from-[#00F0FF] via-[#050505] to-[#FF6800]'}`}></div>

      {/* Decorative Floating Cards Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          variants={floatingCard}
          animate="animate"
          className="absolute top-20 left-[10%] w-32 h-48 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 rotate-12"
        />
        <motion.div
          variants={floatingCard}
          animate="animate"
          transition={{ delay: 1 }}
          className="absolute bottom-40 right-[10%] w-40 h-56 bg-theme-primary/20 backdrop-blur-md rounded-xl border border-white/20 -rotate-6"
        />
        <motion.div
          variants={floatingCard}
          animate="animate"
          transition={{ delay: 2 }}
          className="absolute top-1/3 right-[20%] w-24 h-32 bg-theme-secondary/20 backdrop-blur-md rounded-xl border border-white/20 rotate-45"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="z-10 text-center px-4 max-w-4xl"
      >
        <div className="mb-8 flex justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="p-6 bg-white/10 rounded-full backdrop-blur-xl border border-white/30 shadow-2xl relative"
          >
            <Sparkles className="w-12 h-12 text-theme-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            <div className="w-12 h-12 border-2 border-dashed border-white/50 rounded-full animate-spin-slow"></div>
          </motion.div>
        </div>

        <h1 className="text-7xl md:text-9xl font-black mb-6 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white/70 drop-shadow-sm">
          Savoir
        </h1>

        <p className="text-xl md:text-3xl mb-12 max-w-2xl mx-auto font-serif italic text-white/90 leading-relaxed">
          "The art of remembering, <br /> redesigned for the modern mind."
        </p>

        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="rounded-full inline-block"
        >
          <Button
            onClick={onEnter}
            className={`group relative inline-flex items-center justify-center px-12 py-6 text-xl font-bold transition-all duration-300 rounded-full focus:outline-none shadow-2xl overflow-hidden
              ${isTropical ? 'bg-white text-[#097C87]' : 'bg-white text-black'}
            `}
            style={{
              boxShadow: "0px 0px 30px var(--color-primary)"
            }}
          >
            <span className="relative z-10 flex items-center gap-3">
              <Layers className="w-6 h-6" />
              Start Learning
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </span>
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 bg-theme-primary`}></div>
          </Button>
        </motion.div>
      </motion.div>

      <div className="absolute bottom-8 text-white/40 text-sm font-medium tracking-widest uppercase">
        Press Enter to Begin
      </div>
    </div>
  );
};

export default Landing;