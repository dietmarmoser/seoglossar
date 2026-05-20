
'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { useTheme } from 'next-themes';

// Dynamically import ForceGraph2D to avoid SSR issues
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] flex items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-lg">
      <div className="text-gray-500">Lade Grafik...</div>
    </div>
  ),
});

interface GraphNode {
  id: string;
  label: string;
  level: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number;
  fy?: number;
}

interface GraphLink {
  source: string;
  target: string;
}

interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

interface TermNetworkGraphProps {
  mainTerm: string;
  glossaryId: number;
  maxLevels?: number;
  onTermClick?: (term: string) => void;
  onDataLoaded?: (data: GraphData) => void;
}

export function TermNetworkGraph({ mainTerm, glossaryId, maxLevels = 3, onTermClick, onDataLoaded }: TermNetworkGraphProps) {
  const graphRef = useRef<any>(null);
  const [graphData, setGraphData] = useState<GraphData>({ nodes: [], links: [] });
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 400 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Get actual theme
  const currentTheme = mounted ? (theme === 'system' ? resolvedTheme : theme) : 'light';
  const isDark = currentTheme === 'dark';

  useEffect(() => {
    setMounted(true);
  }, []);

  // Disable all forces to respect fixed positions
  useEffect(() => {
    if (graphRef.current) {
      graphRef.current.d3Force('charge', null);
      graphRef.current.d3Force('collision', null);
      graphRef.current.d3Force('center', null);
      graphRef.current.d3Force('link', null);
    }
  }, []);

  // Update dimensions based on container size
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const width = containerRef.current.offsetWidth;
        setDimensions({ width, height: 900 }); // Much larger height for more space
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Load network data from API
  useEffect(() => {
    const loadNetworkData = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const response = await fetch('/api/terms/network', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            term: mainTerm,
            glossaryId
          })
        });

        if (!response.ok) {
          throw new Error('Fehler beim Laden der Netzwerk-Daten');
        }

        const data = await response.json();
        
        // Calculate fixed positions for manual layout
        const canvasWidth = 900;
        const canvasHeight = 900;
        const centerX = canvasWidth / 2;
        const centerY = canvasHeight / 2;
        
        // Transform data and assign FIXED positions in a circle
        const nodes: GraphNode[] = data.nodes.map((node: any) => {
          const baseNode: GraphNode = {
            id: node.id,
            label: node.term,
            level: node.level
          };
          
          // Assign fixed positions based on level
          if (node.level === 0) {
            // Main node in center
            baseNode.fx = centerX;
            baseNode.fy = centerY;
          } else if (node.level === 1) {
            // Level 1 nodes in a large circle
            const level1Nodes = data.nodes.filter((n: any) => n.level === 1);
            const index = level1Nodes.findIndex((n: any) => n.id === node.id);
            const angle = (2 * Math.PI * index) / level1Nodes.length - Math.PI / 2;
            const radius = 320; // Very large radius
            baseNode.fx = centerX + Math.cos(angle) * radius;
            baseNode.fy = centerY + Math.sin(angle) * radius;
          }
          
          return baseNode;
        });

        const graphData = { nodes, links: data.links };
        setGraphData(graphData);
        
        // Notify parent component of loaded data
        if (onDataLoaded) {
          onDataLoaded(graphData);
        }
      } catch (err) {
        console.error('Error loading network data:', err);
        setError('Netzwerk konnte nicht geladen werden');
      } finally {
        setIsLoading(false);
      }
    };

    if (mainTerm && glossaryId) {
      loadNetworkData();
    }
  }, [mainTerm, glossaryId, onDataLoaded]);

  const handleNodeClick = useCallback((node: any) => {
    setSelectedNode(node.id);
    if (onTermClick) {
      onTermClick(node.id);
    }
  }, [onTermClick]);

  // Color scheme based on level and theme
  const getLevelColor = useCallback((level: number, isSelected: boolean) => {
    if (isSelected) {
      return isDark ? '#3b82f6' : '#2563eb'; // blue for selected
    }
    
    // Color gradient based on level
    const colors = isDark ? {
      0: '#10b981', // green - main term
      1: '#f59e0b', // amber - level 1
      2: '#8b5cf6', // purple - level 2
      3: '#ec4899', // pink - level 3
      4: '#6b7280', // gray - level 4+
    } : {
      0: '#059669', // green - main term
      1: '#d97706', // amber - level 1
      2: '#7c3aed', // purple - level 2
      3: '#db2777', // pink - level 3
      4: '#4b5563', // gray - level 4+
    };
    
    return colors[Math.min(level, 4) as keyof typeof colors];
  }, [isDark]);

  const nodeColor = useCallback((node: any) => {
    return getLevelColor(node.level, node.id === selectedNode);
  }, [getLevelColor, selectedNode]);

  const linkColor = isDark ? '#374151' : '#d1d5db';
  const textColor = isDark ? '#f3f4f6' : '#1f2937';
  const backgroundColor = isDark ? '#111827' : '#f9fafb';

  if (!mounted || isLoading) {
    return (
      <Card className="p-6">
        <div className="w-full h-[900px] flex items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-lg">
          <div className="text-center space-y-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500 mx-auto" />
            <div className="text-gray-500">Lade Netzwerk-Grafik...</div>
          </div>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6">
        <div className="w-full h-[200px] flex items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-lg">
          <div className="text-center text-gray-500">
            <p>{error}</p>
          </div>
        </div>
      </Card>
    );
  }

  if (graphData.nodes.length === 0) {
    return null;
  }

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex flex-col space-y-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Begriffsnetzwerk ({maxLevels} Ebenen)
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Klicken Sie auf einen Begriff, um mehr zu erfahren • Ziehen zum Verschieben • Scrollen zum Zoomen
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-600" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Hauptbegriff</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-600" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Ebene 1</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-purple-600" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Ebene 2</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-pink-600" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Ebene 3</span>
            </div>
          </div>
        </div>

        <div 
          ref={containerRef}
          className="w-full h-[900px] rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700"
          style={{ backgroundColor }}
        >
          <ForceGraph2D
            ref={graphRef}
            graphData={graphData}
            width={dimensions.width}
            height={dimensions.height}
            nodeLabel="label"
            nodeColor={nodeColor}
            nodeRelSize={8}
            nodeVal={(node: any) => {
              // Size based on level - main term is largest
              const sizes = [20, 15, 12, 10, 8];
              return sizes[Math.min(node.level, 4)];
            }}
            linkColor={() => linkColor}
            linkWidth={2}
            linkDirectionalParticles={2}
            linkDirectionalParticleWidth={2}
            onNodeClick={handleNodeClick}
            nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
              const label = node.label;
              // Font size based on level
              const fontSizes = [14, 13, 12, 11, 10];
              const fontSize = fontSizes[Math.min(node.level, 4)];
              ctx.font = `${fontSize}px Sans-Serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillStyle = textColor;
              
              // Draw text background for better readability
              const textWidth = ctx.measureText(label).width;
              const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.4);
              ctx.fillStyle = backgroundColor;
              ctx.fillRect(
                node.x - bckgDimensions[0] / 2,
                node.y - bckgDimensions[1] / 2,
                bckgDimensions[0],
                bckgDimensions[1]
              );
              
              // Draw text
              ctx.fillStyle = textColor;
              ctx.fillText(label, node.x, node.y);
              
              // Draw node circle - size based on level
              const nodeSizes = [6, 5, 4.5, 4, 3.5];
              const nodeSize = nodeSizes[Math.min(node.level, 4)];
              ctx.beginPath();
              ctx.arc(node.x, node.y, nodeSize, 0, 2 * Math.PI, false);
              ctx.fillStyle = nodeColor(node);
              ctx.fill();
            }}
            warmupTicks={0}
            cooldownTicks={0}
            enableNodeDrag={true}
            enableZoomInteraction={true}
            enablePanInteraction={true}
          />
        </div>

        {selectedNode && selectedNode !== mainTerm && (
          <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              <strong>Ausgewählter Begriff:</strong> {selectedNode}
            </p>
            <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
              Klicken Sie auf den Begriff, um mehr zu erfahren
            </p>
          </div>
        )}

        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="text-xs">
            {graphData.nodes.length} Begriffe • {graphData.links.length} Verbindungen
          </Badge>
          <Badge variant="outline" className="text-xs">
            Max. {maxLevels} Ebenen tief
          </Badge>
        </div>
      </div>
    </Card>
  );
}
