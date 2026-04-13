"use client";

import { motion } from "framer-motion";
import { Archetype } from "@/lib/types";

export default function ArchetypeCard({ archetype }: { archetype: Archetype }) {
  return (
    <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-8 text-center">
      <h2 className="font-mono text-xs uppercase tracking-[3px] text-[#f97316] mb-8 flex items-center gap-3">
        Your Coder Archetype
        <span className="flex-1 h-px bg-[#2a2a3a]" />
      </h2>

      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 200, damping: 12 }}
        className="mb-6"
      >
        <span className="text-7xl">{archetype.emoji}</span>
      </motion.div>

      <motion.h3
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2 }}
        className="font-[family-name:var(--font-playfair)] text-3xl md:text-4xl font-bold text-[#f97316] mb-4"
      >
        {archetype.name}
      </motion.h3>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.4 }}
        className="text-[#8a889a] text-lg max-w-md mx-auto leading-relaxed"
      >
        {archetype.description}
      </motion.p>
    </div>
  );
}
