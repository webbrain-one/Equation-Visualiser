
import React, { useEffect, useRef } from 'react';
import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';

// Initialize mermaid once
mermaid.initialize({
  startOnLoad: true,
  theme: 'dark',
  securityLevel: 'loose',
  fontFamily: 'Inter',
  flowchart: {
    useMaxWidth: true,
    htmlLabels: true,
    curve: 'basis',
  },
});

interface MermaidProps {
  chart: string;
}

const Mermaid: React.FC<MermaidProps> = ({ chart }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const renderChart = async () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = ''; // Clear previous content
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        try {
          const { svg } = await mermaid.render(id, chart);
          containerRef.current.innerHTML = svg;
        } catch (error) {
          console.error('Mermaid rendering failed:', error);
          containerRef.current.innerHTML = '<p class="text-red-500">Error rendering diagram</p>';
        }
      }
    };

    renderChart();
  }, [chart]);

  return (
    <div className="mermaid-container w-full bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 overflow-hidden shadow-inner flex justify-center items-center min-h-[400px]" ref={containerRef} />
  );
};

export default Mermaid;
