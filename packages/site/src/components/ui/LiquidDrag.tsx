"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface LiquidDragItem {
  id: string;
  content: React.ReactNode;
  className?: string;
}

interface LiquidDragProps {
  items: LiquidDragItem[];
  className?: string;
  direction?: "horizontal" | "vertical";
  gap?: number;
  onReorder?: (newOrder: string[]) => void;
  children?: (item: LiquidDragItem, index: number, isDragging: boolean) => React.ReactNode;
}

export function LiquidDrag({
  items,
  className = "",
  direction = "horizontal",
  gap = 16,
  onReorder,
  children,
}: LiquidDragProps) {
  const [order, setOrder] = useState(items.map((i) => i.id));
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const handleDragStart = useCallback(
    (e: React.DragEvent | any, id: string) => {
      const element = itemRefs.current.get(id);
      if (element) {
        const rect = element.getBoundingClientRect();
        setDragOffset({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      }
      setDraggingId(id);
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
      }
    },
    []
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent | any, targetId: string) => {
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = "move";
      }

      if (draggingId && draggingId !== targetId) {
        const draggingIndex = order.indexOf(draggingId);
        const targetIndex = order.indexOf(targetId);

        if (draggingIndex !== -1 && targetIndex !== -1) {
          const newOrder = [...order];
          newOrder.splice(draggingIndex, 1);
          newOrder.splice(targetIndex, 0, draggingId);
          setOrder(newOrder);
        }
      }
    },
    [draggingId, order]
  );

  const handleDragEnd = useCallback(() => {
    setDraggingId(null);
    if (onReorder) {
      onReorder(order);
    }
  }, [order, onReorder]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const getItemById = (id: string) => items.find((i) => i.id === id);

  return (
    <div
      className={cn(
        "flex",
        direction === "horizontal" ? "flex-row" : "flex-col",
        "gap-4",
        className
      )}
      style={{ gap }}
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      <AnimatePresence mode="popLayout">
        {order.map((id, index) => {
          const item = getItemById(id);
          if (!item) return null;

          const isDragging = draggingId === id;

          return (
            <motion.div
              key={id}
              ref={(el) => {
                if (el) itemRefs.current.set(id, el);
              }}
              draggable
              onDragStart={(e) => handleDragStart(e, id)}
              onDragOver={(e) => handleDragOver(e, id)}
              onDragEnd={handleDragEnd}
              layout
              className={cn(
                "relative flex-1 min-w-0 cursor-grab active:cursor-grabbing",
                "transition-all duration-300 ease-out",
                isDragging && "z-50 scale-[1.02] shadow-elevated"
              )}
              style={{
                boxShadow: isDragging
                  ? "0 20px 60px rgba(0, 240, 224, 0.3)"
                  : "0 4px 24px rgba(0, 0, 0, 0.4)",
                borderColor: isDragging ? "rgba(0, 240, 224, 0.5)" : "rgba(30, 42, 58, 1)",
              }}
              whileDrag={{ scale: 1.02, rotateZ: 1 }}
              dragElastic={0.2}
            >
              {children
                ? children(item, index, isDragging)
                : (
                    <div className={cn("p-6 rounded-lg bg-bg-elevated border", item.className)}>
                      {item.content}
                    </div>
                  )}
              {isDragging && (
                <motion.div
                  className="absolute -inset-1 rounded-lg border-2 border-accent-cyan/50"
                  animate={{ boxShadow: "0 0 30px rgba(0, 240, 224, 0.5)" }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                />
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}