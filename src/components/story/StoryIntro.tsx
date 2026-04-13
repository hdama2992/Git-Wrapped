"use client";

import { motion } from "framer-motion";
import { GitWrappedData } from "@/lib/types";
import RobotMascot from "@/components/RobotMascot";

export default function StoryIntro({ data }: { data: GitWrappedData }) {
  return (
    <div className="h-full flex flex-col items-center justify-center px-6 relative">
      {/* Robot mascot */}
      <div className="absolute bottom-16 right-4 z-20 md:bottom-20 md:right-10">
        <RobotMascot mood="wave" size={120} />
      </div>
      {/* Glowing orb background */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.05, 0.1, 0.05] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          className="w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(249,115,22,0.15)_0%,transparent_70%)]"
        />
      </div>

      <motion.img
        src={data.avatarUrl}
        alt={data.username}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
        className="w-24 h-24 rounded-full border-3 border-[#f97316] mb-8 z-10"
      />

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-[#8a889a] text-lg font-mono mb-3 z-10"
      >
        Hey, <span className="text-[#f97316]">{data.username}</span>
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="font-[family-name:var(--font-playfair)] text-4xl md:text-6xl font-black text-center z-10"
      >
        Let&apos;s look at your
        <br />
        <span className="text-[#f97316]">{data.year}</span> in code
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.3 }}
        className="text-[#8a889a] mt-6 text-sm font-mono z-10"
      >
        It&apos;s been quite a year...
      </motion.p>
    </div>
  );
}
