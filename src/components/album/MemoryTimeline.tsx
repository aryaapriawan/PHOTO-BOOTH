import React, { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMemories } from '../../context/MemoryContext';
import { MemoryCard } from './MemoryCard';
import { ConnectedLine } from './ConnectedLine';
import { AddMemoryModal } from './AddMemoryModal';
import { Plus, Sparkles } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export const MemoryTimeline: React.FC = () => {
  const { memories } = useMemories();
  const timelineRef = useRef<HTMLDivElement>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
    const el = timelineRef.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const polaroids = el.querySelectorAll<HTMLElement>('.polaroid-container');
      const textBlocks = el.querySelectorAll<HTMLElement>('.memory-text-container');

      gsap.set(polaroids, { opacity: 0, y: 40 });
      gsap.set(textBlocks, { opacity: 0, y: 30 });

      ScrollTrigger.batch(polaroids, {
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power2.out',
            stagger: 0.05,
            overwrite: 'auto',
            force3D: true,
            onComplete: () => {
              gsap.set(batch, { clearProps: 'y' });
            },
          });
        },
        start: 'top 90%',
        once: true,
      });

      ScrollTrigger.batch(textBlocks, {
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power2.out',
            stagger: 0.05,
            overwrite: 'auto',
            force3D: true,
            onComplete: () => {
              gsap.set(batch, { clearProps: 'y' });
            },
          });
        },
        start: 'top 88%',
        once: true,
      });
    }, el);

    return () => ctx.revert();
  }, [memories.length]);

  return (
    <section
      id="timeline-section"
      ref={timelineRef}
      className="relative w-full py-16 sm:py-24 overflow-hidden"
    >
      <ConnectedLine timelineRef={timelineRef} />

      <div className="relative z-20 space-y-12 sm:space-y-20">
        {memories.map((memory, index) => (
          <MemoryCard key={memory.id} memory={memory} index={index} />
        ))}
      </div>

      {/* ADD NEW MEMORY INVITATION BOX AT THE BOTTOM OF THE TIMELINE */}
      <div className="relative z-30 max-w-xl mx-auto mt-16 sm:mt-24 px-4 text-center">
        <div className="box-3d box-3d-rose bg-[#FFFDF8] rounded-3xl border-2 border-[#362925] p-6 sm:p-8 flex flex-col items-center shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-[#FAF5EE] border-2 border-[#362925] box-3d box-3d-gold flex items-center justify-center mb-3">
            <Plus className="w-6 h-6 text-[#C98F91]" />
          </div>

          <h4 className="font-serif text-2xl sm:text-3xl font-bold text-[#362925]">
            Ada Momen Baru Kita Berdua?
          </h4>

          <p className="font-handwritten text-xl text-[#C98F91] font-semibold mt-1">
            "Kisah ini tak akan pernah selesai, yuk tambah kenangan baru ♡"
          </p>

          <p className="text-xs text-[#362925]/75 mt-2 max-w-md leading-relaxed font-sans">
            Upload foto, tanggal, dan kisah barumu. Kenangan baru akan otomatis tersambung ke bawah linimasa ini dan tersimpan di database Supabase!
          </p>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="box-3d box-3d-gold mt-5 px-7 py-3 rounded-2xl bg-[#DDA15E] hover:bg-[#c98e4d] border-2 border-[#362925] text-[#362925] font-serif font-bold text-sm sm:text-base flex items-center gap-2 cursor-pointer transition-all active:scale-95 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kenangan Baru ke Album</span>
            <Sparkles className="w-4 h-4 text-[#362925]" />
          </button>
        </div>
      </div>

      {/* Add Memory Modal */}
      <AddMemoryModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </section>
  );
};
