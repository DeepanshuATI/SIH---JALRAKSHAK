'use client';

import { motion } from 'framer-motion';

const Card = ({ title, emoji, children }: { title: string; emoji: string; children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-cyan-200/50"
  >
    <div className="flex items-center mb-4">
      <span className="text-2xl mr-3">{emoji}</span>
      <h2 className="text-xl font-semibold text-cyan-700">{title}</h2>
    </div>
    <div className="text-cyan-800 leading-relaxed">
      {children}
    </div>
  </motion.div>
);

export default function EducatePage() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="flex items-center mb-8">
        <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
          <span className="text-2xl">📚</span>
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
          Educate Yourself
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="India's Water Stress: The Big Picture" emoji="🌏">
          <ul className="list-disc pl-5 space-y-2">
            <li>India holds roughly 18% of the world's population but only about 4% of global freshwater resources.</li>
            <li>Groundwater extraction is the highest in the world; many regions face rapidly falling water tables.</li>
            <li>Climate change intensifies extremes: longer dry spells, heavier downpours, and flash floods.</li>
          </ul>
          <p className="mt-3 text-sm text-cyan-700">
            Sources: NITI Aayog CWMI highlights; Central Ground Water Board updates; national news analyses.
          </p>
        </Card>

        <Card title="Why Is This Happening?" emoji="🧭">
          <ul className="list-disc pl-5 space-y-2">
            <li>Agriculture uses ~80% of India's water, often with inefficient irrigation.</li>
            <li>Fast urban growth drives rising domestic and industrial demand.</li>
            <li>Groundwater over-extraction in key food-bowl states stresses aquifers.</li>
            <li>Pollution and poor wastewater treatment degrade available supplies.</li>
          </ul>
        </Card>

        <Card title="Recent Flashpoint: City Day-Zero Risks" emoji="🚰">
          <p>
            Several Indian metros have faced acute shortages in recent years due to weak monsoons, rapid urbanization,
            and over-reliance on groundwater and distant reservoirs. Proactive conservation and diversified sources are key
            to resilience.
          </p>
        </Card>

        <Card title="What’s Being Done" emoji="🏛️">
          <ul className="list-disc pl-5 space-y-2">
            <li>Jal Jeevan Mission aims to provide functional tap connections to rural households.</li>
            <li>Atal Bhujal Yojana pilots community-led groundwater management in stressed blocks.</li>
            <li>Local bodies adopt rainwater harvesting, lake rejuvenation, and demand management.</li>
          </ul>
        </Card>

        <Card title="What You Can Do" emoji="💡">
          <ul className="list-disc pl-5 space-y-2">
            <li>Fix leaks quickly; use aerators and low-flow fixtures.</li>
            <li>Adopt bucket showers; run washing machines with full loads.</li>
            <li>Harvest rainwater where possible; recharge pits for homes and communities.</li>
            <li>Landscape with native, drought-tolerant plants; mulch to reduce evaporation.</li>
          </ul>
        </Card>

        <Card title="Learn More" emoji="🔗">
          <ul className="list-disc pl-5 space-y-2">
            <li>
              Read about groundwater management programs and community conservation on government and multilateral portals
              such as NITI Aayog, CGWB, and World Bank.
            </li>
            <li>Follow credible national reporting on droughts, groundwater trends, and urban water security.</li>
          </ul>
        </Card>
      </div>
    </motion.div>
  );
}


