import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Star, MapPin, Navigation, Mountain, Building2, Landmark, Clock, Users, Gauge, Check } from 'lucide-react';

const categoryIcon = {
  Nature: Mountain,
  City: Building2,
  Heritage: Landmark,
};

const difficultyColor = {
  Easy: '#22d3ee',
  Moderate: '#fbbf24',
  Challenging: '#ef4444',
};

export default function PackageDetail({ 
  pkg, 
  destinationName, 
  destinationCategory, 
  getCategoryColor, 
  onBack, 
  onClose,
  isMobile 
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const accentColor = getCategoryColor(destinationCategory);
  const CategoryIcon = categoryIcon[destinationCategory] || Landmark;

  return (
    <motion.div
      className={`absolute inset-0 z-50 flex ${isMobile ? 'items-end' : 'items-center justify-center p-6'}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ 
        background: isMobile ? 'rgba(12, 13, 20, 0.7)' : 'rgba(12, 13, 20, 0.6)', 
        backdropFilter: isMobile ? 'blur(3px)' : 'blur(6px)',
        WebkitBackdropFilter: isMobile ? 'blur(3px)' : 'blur(6px)',
      }}
    >
      <motion.div
        initial={isMobile ? { y: '100%' } : { y: 60, opacity: 0, scale: 0.92 }}
        animate={isMobile ? { y: 0 } : { y: 0, opacity: 1, scale: 1 }}
        exit={isMobile ? { y: '100%' } : { y: 40, opacity: 0, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={`w-full max-w-lg overflow-y-auto relative ${
          isMobile ? 'max-h-[92vh] rounded-t-3xl rounded-b-none p-5 pb-8 scrollbar-none' : 'max-h-[85vh] rounded-3xl p-7'
        }`}
        style={{
          background: 'rgba(26, 27, 46, 0.95)',
          backdropFilter: 'blur(28px) saturate(1.5)',
          WebkitBackdropFilter: 'blur(28px) saturate(1.5)',
          border: isMobile ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(255,255,255,0.07)',
          borderBottom: isMobile ? 'none' : undefined,
          boxShadow: isMobile 
            ? `0 -10px 40px rgba(0,0,0,0.5), 0 0 30px ${accentColor}06`
            : `0 20px 60px rgba(0,0,0,0.5), 0 0 40px ${accentColor}08, inset 0 1px 0 rgba(255,255,255,0.04)`,
        }}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-5">
          <motion.button
            onClick={onBack}
            whileHover={isMobile ? undefined : { scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="glass-button px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm flex items-center gap-2"
            style={{ color: '#e8e8f0' }}
          >
            ← Back to packages
          </motion.button>
          <motion.button
            onClick={onClose}
            whileHover={isMobile ? undefined : { scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            className="p-1.5 sm:p-2 rounded-full glass-button"
            style={{ color: '#8888a8' }}
          >
            <X size={16} />
          </motion.button>
        </div>

        {/* Hero Image */}
        <div className="w-full h-32 sm:h-44 mb-4 sm:mb-5 rounded-2xl overflow-hidden relative bg-white/[0.03]">
           <img 
              src={`https://picsum.photos/seed/${encodeURIComponent(destinationName)}/600/300`}
              alt={destinationName}
              className="w-full h-full object-cover"
           />
           {/* Subtle gradient overlay to blend */}
           <div className="absolute inset-0 bg-gradient-to-t from-[rgba(26,27,46,0.85)] to-transparent opacity-90 mix-blend-multiply"></div>
        </div>

        {/* Agent & Destination */}
        <div className="flex items-center gap-2.5 mb-2">
          <span className="text-xl sm:text-2xl">{pkg.agentLogo}</span>
          <span className="text-xs sm:text-sm font-medium text-[#8888a8]">{pkg.agentName}</span>
        </div>
        <div className="flex items-center gap-2 mb-1">
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold"
            style={{
              backgroundColor: `${accentColor}15`,
              border: `1px solid ${accentColor}30`,
              color: accentColor,
            }}
          >
            <CategoryIcon size={10} />
            {destinationCategory}
          </span>
          <span className="text-[10px] sm:text-xs text-[#55556a]">→</span>
          <span className="text-[10px] sm:text-xs font-medium text-[#8888a8]">{destinationName}</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold mt-2 sm:mt-3 mb-1 text-[#e8e8f0]">
          {pkg.packageName}
        </h2>

        {/* Price + Rating */}
        <div className="flex items-center gap-3 mt-2 mb-5">
          <span className="text-lg sm:text-xl font-bold" style={{ color: accentColor }}>{pkg.price}</span>
          <div className="flex items-center gap-1">
            <Star size={12} fill="#fbbf24" stroke="#fbbf24" />
            <span className="font-bold text-xs sm:text-sm text-[#fbbf24]">{pkg.rating}</span>
          </div>
        </div>

        {/* Info Row */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-5 sm:mb-6">
          {[
            { icon: Clock, label: pkg.duration, title: 'Duration' },
            { icon: Users, label: pkg.groupSize, title: 'Group' },
            { icon: Gauge, label: pkg.difficulty, title: 'Level', color: difficultyColor[pkg.difficulty] },
          ].map(({ icon: Icon, label, title, color }) => (
            <div
              key={title}
              className="rounded-xl p-2 sm:p-3 text-center bg-white/[0.02] border border-white/[0.04]"
            >
              <Icon size={14} style={{ color: color || '#8888a8', margin: '0 auto 4px' }} />
              <div className="text-[11px] font-bold text-[#e8e8f0]" style={{ color: color }}>{label}</div>
              <div className="text-[9px] mt-0.5 text-[#55556a] font-medium uppercase tracking-wider">{title}</div>
            </div>
          ))}
        </div>

        {/* Highlights */}
        <div className="mb-5 sm:mb-6">
          <h3 className="text-[9px] sm:text-xs font-bold uppercase tracking-widest mb-2.5 text-[#55556a]">
            Highlights
          </h3>
          <div className="space-y-2">
            {pkg.highlights.map((h, i) => (
              <motion.div
                key={i}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.05 + i * 0.04 }}
                className="flex items-start gap-2"
              >
                <div
                  className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ backgroundColor: `${accentColor}15`, border: `1px solid ${accentColor}25` }}
                >
                  <Check size={9} style={{ color: accentColor }} />
                </div>
                <span className="text-xs sm:text-sm leading-relaxed text-[#aaaabc]">{h}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Includes */}
        <div className="mb-6 sm:mb-8">
          <h3 className="text-[9px] sm:text-xs font-bold uppercase tracking-widest mb-2.5 text-[#55556a]">
            What's Included
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {pkg.includes.map((item, i) => (
              <motion.span
                key={i}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 + i * 0.03 }}
                className="text-[10px] sm:text-xs px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.06] text-[#8888a8]"
              >
                {item}
              </motion.span>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="flex gap-2 sm:gap-3 mt-4">
          <button
            className="glass-button flex-1 py-3 rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold text-[#e8e8f0]"
          >
            <MapPin size={16} />
            <span>Itinerary</span>
          </button>

          <motion.button
            whileHover={isMobile ? undefined : { scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 py-3 rounded-xl flex items-center justify-center gap-1.5 font-bold text-xs sm:text-sm text-white border-none cursor-pointer"
            style={{
              background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`,
              boxShadow: `0 4px 15px ${accentColor}25, 0 0 30px ${accentColor}08`,
            }}
          >
            <Navigation size={16} />
            <span>Book Now</span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
