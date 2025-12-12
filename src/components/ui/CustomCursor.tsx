import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export const CustomCursor: React.FC = () => {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({ x: e.clientX, y: e.clientY });
        };

        const handleMouseOver = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (
                target.tagName === 'BUTTON' ||
                target.tagName === 'A' ||
                target.closest('button') ||
                target.closest('a') ||
                target.classList.contains('cursor-pointer')
            ) {
                setIsHovered(true);
            } else {
                setIsHovered(false);
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseover', handleMouseOver);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseover', handleMouseOver);
        };
    }, []);

    const springConfig = { type: "spring" as const, stiffness: 500, damping: 28 };
    const trailingSpringConfig = { type: "spring" as const, stiffness: 250, damping: 20 };

    return (
        <>
            <motion.div
                className="fixed top-0 left-0 w-4 h-4 rounded-full bg-theme-primary mix-blend-difference pointer-events-none z-[9999]"
                animate={{
                    x: mousePosition.x - 8,
                    y: mousePosition.y - 8,
                    scale: isHovered ? 0.5 : 1,
                }}
                transition={springConfig}
            />
            <motion.div
                className="fixed top-0 left-0 w-12 h-12 rounded-full border-2 border-theme-secondary pointer-events-none z-[9998] opacity-50"
                animate={{
                    x: mousePosition.x - 24,
                    y: mousePosition.y - 24,
                    scale: isHovered ? 1.5 : 1,
                    borderColor: isHovered ? "var(--color-primary)" : "var(--color-secondary)",
                }}
                transition={trailingSpringConfig}
            />
        </>
    );
};
